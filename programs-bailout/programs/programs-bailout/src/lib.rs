use anchor_lang::prelude::*;

declare_id!("DMfqLesjAA6wFKHLsk5V1npCqEpJyGCM1UvKUMVoRZuz");

#[program]
pub mod programs_bailout {
    use super::*;

    /// Initialize the platform (sets up platform treasury)
    pub fn initialize(ctx: Context<Initialize>, platform_fee_bps: u16) -> Result<()> {
        let platform = &mut ctx.accounts.platform;
        platform.authority = ctx.accounts.authority.key();
        platform.fee_bps = platform_fee_bps;
        platform.total_raised = 0;
        platform.total_campaigns = 0;
        msg!("Platform initialized with fee: {} bps", platform_fee_bps);
        Ok(())
    }

    /// Create a new bail campaign
    pub fn create_campaign(
        ctx: Context<CreateCampaign>,
        case_id: String,
        target_amount: u64,
        beneficiary: Pubkey,
    ) -> Result<()> {
        let campaign = &mut ctx.accounts.campaign;
        let platform = &ctx.accounts.platform;
        
        campaign.case_id = case_id;
        campaign.creator = ctx.accounts.creator.key();
        campaign.beneficiary = beneficiary;
        campaign.target_amount = target_amount;
        campaign.raised_amount = 0;
        campaign.status = CampaignStatus::Active;
        campaign.platform_fee_bps = platform.fee_bps;
        campaign.created_at = Clock::get()?.unix_timestamp;
        campaign.bump = ctx.bumps.campaign;
        
        let platform = &mut ctx.accounts.platform;
        platform.total_campaigns += 1;
        
        msg!(
            "Campaign created: case_id={}, target={}, beneficiary={}",
            campaign.case_id,
            target_amount,
            beneficiary
        );
        
        Ok(())
    }

    /// Contribute SOL to a campaign
    pub fn contribute(ctx: Context<Contribute>, amount: u64) -> Result<()> {
        require!(
            ctx.accounts.campaign.status == CampaignStatus::Active,
            ErrorCode::CampaignNotActive
        );
        
        require!(amount > 0, ErrorCode::InvalidAmount);
        
        // Transfer SOL from contributor to campaign escrow
        anchor_lang::system_program::transfer(
            CpiContext::new(
                ctx.accounts.system_program.to_account_info(),
                anchor_lang::system_program::Transfer {
                    from: ctx.accounts.contributor.to_account_info(),
                    to: ctx.accounts.campaign.to_account_info(),
                },
            ),
            amount,
        )?;
        
        let campaign = &mut ctx.accounts.campaign;
        campaign.raised_amount = campaign.raised_amount
            .checked_add(amount)
            .ok_or(ErrorCode::Overflow)?;
        
        // Check if target reached
        if campaign.raised_amount >= campaign.target_amount {
            campaign.status = CampaignStatus::Funded;
            msg!("Campaign fully funded! Raised: {}", campaign.raised_amount);
        }
        
        msg!(
            "Contribution: {} SOL to campaign {}, new total: {}",
            amount,
            campaign.case_id,
            campaign.raised_amount
        );
        
        Ok(())
    }

    /// Release funds to beneficiary (bail bond service)
    pub fn release_funds(ctx: Context<ReleaseFunds>) -> Result<()> {
        let platform = &ctx.accounts.platform;
        
        require!(
            ctx.accounts.campaign.status == CampaignStatus::Funded,
            ErrorCode::CampaignNotFunded
        );
        
        require!(
            ctx.accounts.authority.key() == platform.authority,
            ErrorCode::Unauthorized
        );
        
        let campaign_balance = ctx.accounts.campaign.to_account_info().lamports();
        require!(campaign_balance > 0, ErrorCode::InsufficientFunds);
        
        // Calculate platform fee
        let platform_fee = campaign_balance
            .checked_mul(ctx.accounts.campaign.platform_fee_bps as u64)
            .ok_or(ErrorCode::Overflow)?
            .checked_div(10000)
            .ok_or(ErrorCode::Overflow)?;
        
        let net_amount = campaign_balance
            .checked_sub(platform_fee)
            .ok_or(ErrorCode::Overflow)?;
        
        // Transfer platform fee to treasury
        **ctx.accounts.platform.to_account_info().try_borrow_mut_lamports()? += platform_fee;
        **ctx.accounts.campaign.to_account_info().try_borrow_mut_lamports()? -= platform_fee;
        
        // Transfer net amount to beneficiary
        **ctx.accounts.beneficiary.to_account_info().try_borrow_mut_lamports()? += net_amount;
        **ctx.accounts.campaign.to_account_info().try_borrow_mut_lamports()? -= net_amount;
        
        let campaign = &mut ctx.accounts.campaign;
        campaign.status = CampaignStatus::Released;
        
        let platform = &mut ctx.accounts.platform;
        platform.total_raised = platform
            .total_raised
            .checked_add(campaign_balance)
            .ok_or(ErrorCode::Overflow)?;
        
        msg!(
            "Funds released: {} to beneficiary, {} platform fee",
            net_amount,
            platform_fee
        );
        
        Ok(())
    }

    /// Refund campaign (if fraud detected or campaign cancelled)
    pub fn refund_campaign(ctx: Context<RefundCampaign>) -> Result<()> {
        let platform = &ctx.accounts.platform;
        
        require!(
            ctx.accounts.campaign.status == CampaignStatus::Active 
                || ctx.accounts.campaign.status == CampaignStatus::Funded,
            ErrorCode::CampaignAlreadyProcessed
        );
        
        require!(
            ctx.accounts.authority.key() == platform.authority
                || ctx.accounts.authority.key() == ctx.accounts.campaign.creator,
            ErrorCode::Unauthorized
        );
        
        // For refunds, we'd need to track individual contributors
        // This is a simplified version - in production, you'd iterate through contributors
        let campaign = &mut ctx.accounts.campaign;
        campaign.status = CampaignStatus::Refunded;
        
        msg!("Campaign refunded: {}", campaign.case_id);
        
        Ok(())
    }
}

#[account]
pub struct Platform {
    pub authority: Pubkey,
    pub fee_bps: u16, // Basis points (500 = 5%)
    pub total_raised: u64,
    pub total_campaigns: u64,
}

#[account]
pub struct Campaign {
    pub case_id: String,        // Arrest record ID
    pub creator: Pubkey,        // Who created the campaign
    pub beneficiary: Pubkey,     // Bail bond service wallet
    pub target_amount: u64,      // Target SOL amount (lamports)
    pub raised_amount: u64,      // Current raised amount (lamports)
    pub status: CampaignStatus,
    pub platform_fee_bps: u16,  // Platform fee in basis points
    pub created_at: i64,         // Unix timestamp
    pub bump: u8,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum CampaignStatus {
    Active,
    Funded,
    Released,
    Refunded,
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + 32 + 2 + 8 + 8, // discriminator + authority + fee_bps + total_raised + total_campaigns
        seeds = [b"platform"],
        bump
    )]
    pub platform: Account<'info, Platform>,
    
    #[account(mut)]
    pub authority: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(case_id: String)]
pub struct CreateCampaign<'info> {
    #[account(
        init,
        payer = creator,
        space = 8 + // discriminator
            4 + case_id.len() + // case_id (String)
            32 + // creator
            32 + // beneficiary
            8 + // target_amount
            8 + // raised_amount
            1 + 4 + // status (enum)
            2 + // platform_fee_bps
            8 + // created_at
            1, // bump
        seeds = [b"campaign", case_id.as_bytes()],
        bump
    )]
    pub campaign: Account<'info, Campaign>,
    
    #[account(
        seeds = [b"platform"],
        bump
    )]
    pub platform: Account<'info, Platform>,
    
    #[account(mut)]
    pub creator: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Contribute<'info> {
    #[account(mut)]
    pub campaign: Account<'info, Campaign>,
    
    #[account(mut)]
    pub contributor: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ReleaseFunds<'info> {
    #[account(
        mut,
        seeds = [b"campaign", campaign.case_id.as_bytes()],
        bump = campaign.bump
    )]
    pub campaign: Account<'info, Campaign>,
    
    #[account(
        seeds = [b"platform"],
        bump
    )]
    pub platform: Account<'info, Platform>,
    
    /// CHECK: Beneficiary account (bail bond service)
    #[account(mut)]
    pub beneficiary: AccountInfo<'info>,
    
    pub authority: Signer<'info>,
}

#[derive(Accounts)]
pub struct RefundCampaign<'info> {
    #[account(
        mut,
        seeds = [b"campaign", campaign.case_id.as_bytes()],
        bump = campaign.bump
    )]
    pub campaign: Account<'info, Campaign>,
    
    #[account(
        seeds = [b"platform"],
        bump
    )]
    pub platform: Account<'info, Platform>,
    
    pub authority: Signer<'info>,
}

#[error_code]
pub enum ErrorCode {
    #[msg("Campaign is not active")]
    CampaignNotActive,
    #[msg("Campaign is not fully funded")]
    CampaignNotFunded,
    #[msg("Campaign has already been processed")]
    CampaignAlreadyProcessed,
    #[msg("Invalid amount")]
    InvalidAmount,
    #[msg("Insufficient funds")]
    InsufficientFunds,
    #[msg("Unauthorized")]
    Unauthorized,
    #[msg("Overflow")]
    Overflow,
}
