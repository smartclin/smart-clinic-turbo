import { Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';

import { TEXT } from './config';

interface SubmitButtonProps {
  isPending: boolean;
  isLoadingTimes: boolean;
}

export function SubmitButton({ isPending, isLoadingTimes }: SubmitButtonProps) {
  return (
    <Button
      className="w-full"
      disabled={isPending || isLoadingTimes}
      type="submit"
    >
      {isPending ? (
        <span className="flex items-center">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          {TEXT.buttonCreating}
        </span>
      ) : (
        TEXT.buttonCreate
      )}
    </Button>
  );
}
