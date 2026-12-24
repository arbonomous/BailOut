/**\n * Custom hook for managing bail cases\n */

import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient } from '../rpc-client';
import { BailCase } from '../types';

export const useBailCases = () => {
  const { data: cases = [] } = useQuery(
    queryClient.bailstream.listCases.queryOptions()
  );

  return cases as BailCase[];
};

export const useBailStats = () => {
  const { data: stats } = useQuery(
    queryClient.bailstream.getStats.queryOptions()
  );

  return stats;
};

export const useCreateCase = () => {
  return useMutation(queryClient.bailstream.createCase.mutationOptions());
};

export const useLikeCase = () => {
  return useMutation(queryClient.bailstream.likeCase.mutationOptions());
};

export const useAddDonation = () => {
  return useMutation(queryClient.bailstream.addDonation.mutationOptions());
};

export const useAddComment = () => {
  return useMutation(queryClient.bailstream.addComment.mutationOptions());
};

export const useComments = (caseId: string | null) => {
  return useQuery(queryClient.bailstream.getComments.queryOptions({ input: caseId || '' }));
};

export const useLoadRecentArrests = () => {
  return useMutation(queryClient.arrestApi.recent.mutationOptions());
};

export const useLoadMockArrests = () => {
  return useMutation(queryClient.mockArrests.recent.mutationOptions());
};

export const useLoadFreeArrests = () => {
  return useMutation(queryClient.freeArrests.recent.mutationOptions());
};

export const useLoadScraperArrests = () => {
  return useMutation(queryClient.scraper.recent.mutationOptions());
};

