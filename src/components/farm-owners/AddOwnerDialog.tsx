import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { useState } from "react";

interface AddOwnerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  newOwner: { username: string; password: string; full_name: string; email: string; role: string };
  onUsernameChange: (username: string) => void;
  onPasswordChange: (password: string) => void;
  onFullNameChange: (full_name: string) => void;
  onEmailChange: (email: string) => void;
  onRoleChange: (role: string) => void;
  onAdd: () => void;
}

const AddOwnerDialog = ({ 
  open, 
  onOpenChange, 
  newOwner, 
  onUsernameChange, 
  onPasswordChange,
  onFullNameChange,
  onEmailChange,
  onRoleChange,
  onAdd 
}: AddOwnerDialogProps) => {
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!newOwner.username || !newOwner.password || !newOwner.full_name || !newOwner.email) {
      return;
    }
    setLoading(true);
    try {
      await onAdd();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Thêm Chủ Trại
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Thêm Chủ Trại Mới</DialogTitle>
          <DialogDescription>Nhập thông tin của chủ trại mới</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="username">Tên Đăng Nhập *</Label>
            <Input
              id="username"
              placeholder="bee01"
              value={newOwner.username}
              onChange={(e) => onUsernameChange(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Mật Khẩu *</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={newOwner.password}
              onChange={(e) => onPasswordChange(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="full_name">Họ Tên *</Label>
            <Input
              id="full_name"
              placeholder="Nguyễn Văn A"
              value={newOwner.full_name}
              onChange={(e) => onFullNameChange(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              placeholder="nguyenvana@example.com"
              value={newOwner.email}
              onChange={(e) => onEmailChange(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">Vai Trò *</Label>
            <Select value={newOwner.role} onValueChange={onRoleChange}>
              <SelectTrigger>
                <SelectValue placeholder="Chọn vai trò" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="KEEPER">KEEPER (Người Nuôi Ong)</SelectItem>
                <SelectItem value="ADMIN">ADMIN (Quản Trị Viên)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button 
            onClick={handleAdd} 
            className="w-full" 
            disabled={loading || !newOwner.username || !newOwner.password || !newOwner.full_name || !newOwner.email}
          >
            {loading ? "Đang thêm..." : "Thêm Chủ Trại"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddOwnerDialog;
