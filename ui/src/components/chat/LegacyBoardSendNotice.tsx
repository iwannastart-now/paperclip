import { t, useTranslation } from "@/i18n";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export function LegacyBoardSendNotice({ onDiscard }: { onDiscard: () => void }) {
  const { t } = useTranslation();
  return <AlertDialog>
    <AlertDialogTrigger asChild>
      <Button size="sm" variant="outline">{t("chat.channelSend.discardSavedDeliveryRecord")}</Button>
    </AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{t("chat.channelSend.discardSavedDeliveryRecordbab77")}</AlertDialogTitle>
        <AlertDialogDescription>
          {t("chat.channelSend.firstCheckActivityDiscardingThisBrowserRecordDoesNotCancelAnUpdateThat39755f")}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>{t("chat.channelSend.keepRecord")}</AlertDialogCancel>
        <AlertDialogAction onClick={onDiscard}>{t("chat.channelSend.discardRecord")}</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>;
}
