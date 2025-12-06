import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";

interface EditUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: number | null;
  currentName: string;
  onSave: (userId: number, fullName: string) => Promise<void>;
}

const EditUserDialog = ({ open, onOpenChange, userId, currentName, onSave }: EditUserDialogProps) => {
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setFullName(currentName);
    }
  }, [open, currentName]);

  const handleSave = async () => {
    if (!userId || !fullName.trim()) return;
    
    try {
      setLoading(true);
      await onSave(userId, fullName.trim());
      onOpenChange(false);
    } catch (error) {
      // Error handling is done in parent component
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Chỉnh Sửa Tên Người Dùng</DialogTitle>
          <DialogDescription>Cập nhật tên đầy đủ của người dùng</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Họ Tên</Label>
            <Input
              id="fullName"
              placeholder="Nguyễn Văn A"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !loading) {
                  handleSave();
                }
              }}
            />
          </div>
          <Button onClick={handleSave} className="w-full" disabled={loading || !fullName.trim()}>
            {loading ? "Đang lưu..." : "Lưu Thay Đổi"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditUserDialog;

