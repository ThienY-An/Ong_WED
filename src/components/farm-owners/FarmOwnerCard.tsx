import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lock, Unlock, Edit, Mail, MapPin } from "lucide-react";
import { FarmOwner } from "@/types";

interface FarmOwnerCardProps {
  owner: FarmOwner;
  onToggleStatus: (id: number) => void;
  onEdit: (id: number) => void;
  onNotify: (id: number) => void;
  onViewLocations: (id: number) => void;
}

const FarmOwnerCard = ({ owner, onToggleStatus, onEdit, onNotify, onViewLocations }: FarmOwnerCardProps) => {
  return (
    <Card className="transition-all hover:shadow-md">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">{owner.name}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">{owner.email}</p>
          </div>
          <Badge variant={owner.status === "active" ? "default" : "secondary"}>
            {owner.status === "active" ? "Hoạt Động" : "Đã Khóa"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div>
            <p className="text-sm text-muted-foreground">Tổ Ong</p>
            <p className="text-2xl font-bold">{owner.hives}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Nhật Ký</p>
            <p className="text-2xl font-bold">{owner.logs}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Cảnh Báo</p>
            <p className="text-2xl font-bold text-destructive">{owner.warnings}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Hoạt Động</p>
            <p className="text-sm font-medium">{owner.lastActive}</p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button size="sm" variant="outline" onClick={() => onEdit(owner.id)}>
            <Edit className="mr-2 h-4 w-4" />
            Chỉnh Sửa
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onToggleStatus(owner.id)}
          >
            {owner.status === "active" ? (
              <>
                <Lock className="mr-2 h-4 w-4" />
                Khóa
              </>
            ) : (
              <>
                <Unlock className="mr-2 h-4 w-4" />
                Mở Khóa
              </>
            )}
          </Button>
          <Button size="sm" variant="outline" onClick={() => onNotify(owner.id)}>
            <Mail className="mr-2 h-4 w-4" />
            Thông Báo
          </Button>
          <Button size="sm" variant="outline" onClick={() => onViewLocations(owner.id)}>
            <MapPin className="mr-2 h-4 w-4" />
            Vị Trí
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default FarmOwnerCard;
