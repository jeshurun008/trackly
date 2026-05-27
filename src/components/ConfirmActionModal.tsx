import { useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface ConfirmActionModalProps {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  variant: "approve" | "reject";
  onConfirm: (reason?: string) => void;
}

export const ConfirmActionModal = ({ open, onOpenChange, variant, onConfirm }: ConfirmActionModalProps) => {
  const [reason, setReason] = useState("");
  const isApprove = variant === "approve";
  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) setReason(""); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display">
            {isApprove ? "Approve this timesheet?" : "Reject this timesheet?"}
          </DialogTitle>
          <DialogDescription>
            {isApprove
              ? "The submitter will be notified that their timesheet has been approved."
              : "Let the submitter know what to fix before resubmitting."}
          </DialogDescription>
        </DialogHeader>

        {!isApprove && (
          <div className="pt-1">
            <Label>Rejection reason</Label>
            <Textarea
              className="mt-1.5 min-h-[100px]"
              placeholder="e.g. Hours on Wednesday don't match the project plan…"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          {isApprove ? (
            <Button
              className="bg-success text-success-foreground hover:bg-success/90"
              onClick={() => { onConfirm(); onOpenChange(false); }}
            >
              Confirm approval
            </Button>
          ) : (
            <Button
              variant="destructive"
              onClick={() => { onConfirm(reason); onOpenChange(false); setReason(""); }}
            >
              Confirm rejection
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
