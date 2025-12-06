import { useState, useEffect, useCallback, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api } from "@/services/api";
import { FarmOwner, UserAccount } from "@/types";
import FarmOwnerCard from "@/components/farm-owners/FarmOwnerCard";
import AddOwnerDialog from "@/components/farm-owners/AddOwnerDialog";
import EditUserDialog from "@/components/farm-owners/EditUserDialog";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const FarmOwners = () => {
  const navigate = useNavigate();
  const [owners, setOwners] = useState<FarmOwner[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newOwner, setNewOwner] = useState({ 
    username: "", 
    password: "", 
    full_name: "", 
    email: "", 
    role: "KEEPER" 
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalOwners, setTotalOwners] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [editingUserName, setEditingUserName] = useState("");
  const pageSize = 10;

  const normalizeUser = useCallback((user: UserAccount): FarmOwner => ({
    id: user.user_id,
    name: user.full_name?.trim() || user.username,
    email: user.email || "Không có email",
    hives: user.hive_count ?? 0,
    logs: user.diary_count ?? 0,
    warnings: user.alert_count ?? 0,
    status: user.is_active === 1 ? "active" : "locked",
    lastActive: user.role || "Chưa rõ vai trò",
  }), []);

  useEffect(() => {
    const fetchOwners = async () => {
      try {
        setLoading(true);
        const response = await api.getUsers(currentPage, pageSize);
        const normalized = response.data.map(normalizeUser);
        setOwners(normalized);
        setTotalOwners(response.pagination?.total ?? normalized.length);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Không thể tải danh sách người dùng";
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };
    fetchOwners();
  }, [currentPage, pageSize, normalizeUser]);

  const toggleStatus = async (id: number) => {
    const owner = owners.find(o => o.id === id);
    if (!owner) return;
    
    const newStatus: "active" | "locked" = owner.status === "active" ? "locked" : "active";
    const isActive = newStatus === "active";
    
    try {
      // Optimistic update
      setOwners(owners.map(o => 
        o.id === id ? { ...o, status: newStatus } : o
      ));
      
      await api.updateUserStatus(id, isActive);
      toast.success(`Đã ${isActive ? "mở khóa" : "khóa"} tài khoản thành công`);
    } catch (error) {
      // Revert on error
      setOwners(owners.map(o => 
        o.id === id ? { ...o, status: owner.status } : o
      ));
      const message = error instanceof Error ? error.message : "Không thể cập nhật trạng thái";
      toast.error(message);
    }
  };

  const handleEdit = (id: number) => {
    const owner = owners.find(o => o.id === id);
    if (owner) {
      setEditingUserId(id);
      setEditingUserName(owner.name);
      setIsEditDialogOpen(true);
    }
  };

  const handleSaveEdit = async (userId: number, fullName: string) => {
    try {
      await api.updateUser(userId, fullName);
      
      // Update local state
      setOwners(owners.map(o => 
        o.id === userId ? { ...o, name: fullName } : o
      ));
      
      toast.success("Đã cập nhật tên người dùng thành công");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Không thể cập nhật tên người dùng";
      toast.error(message);
      throw error;
    }
  };

  const handleAddOwner = async () => {
    if (!newOwner.username || !newOwner.password || !newOwner.full_name || !newOwner.email) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }

    try {
      const createdUser = await api.createUser({
        username: newOwner.username,
        password: newOwner.password,
        full_name: newOwner.full_name,
        email: newOwner.email,
        role: newOwner.role,
      });

      // Convert to FarmOwner format
      const newFarmOwner: FarmOwner = {
        id: createdUser.user_id,
        name: createdUser.full_name || createdUser.username,
        email: createdUser.email || "Không có email",
        hives: createdUser.hive_count ?? 0,
        logs: createdUser.diary_count ?? 0,
        warnings: createdUser.alert_count ?? 0,
        status: createdUser.is_active === 1 ? "active" : "locked",
        lastActive: createdUser.role || "Chưa rõ vai trò",
      };

      // Reset form
      setNewOwner({ username: "", password: "", full_name: "", email: "", role: "KEEPER" });
      setIsAddDialogOpen(false);
      
      // Refresh the list by fetching again
      const response = await api.getUsers(currentPage, pageSize);
      const normalized = response.data.map(normalizeUser);
      setOwners(normalized);
      setTotalOwners(response.pagination?.total ?? normalized.length);
      
      toast.success("Đã thêm chủ trại thành công");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Không thể thêm chủ trại";
      toast.error(message);
    }
  };

  const filteredOwners = owners.filter(owner =>
    owner.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    owner.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const displayOwners = searchQuery ? filteredOwners : owners;
  const totalPages = searchQuery ? 1 : Math.max(1, Math.ceil(totalOwners / pageSize));
  const showPagination = !searchQuery && totalPages > 1;

  const paginationRange = useMemo(() => {
    if (!showPagination) return [];
    if (totalPages <= 6) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: (number | "start-ellipsis" | "end-ellipsis")[] = [1];
    const leftSibling = Math.max(currentPage - 1, 2);
    const rightSibling = Math.min(currentPage + 1, totalPages - 1);

    if (leftSibling > 2) {
      pages.push("start-ellipsis");
    }

    for (let i = leftSibling; i <= rightSibling; i += 1) {
      pages.push(i);
    }

    if (rightSibling < totalPages - 1) {
      pages.push("end-ellipsis");
    }

    pages.push(totalPages);
    return pages;
  }, [currentPage, showPagination, totalPages]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Chủ Trại</h1>
          <p className="text-muted-foreground mt-1">Quản lý và theo dõi tài khoản chủ trại</p>
        </div>
        <AddOwnerDialog
          open={isAddDialogOpen}
          onOpenChange={setIsAddDialogOpen}
          newOwner={newOwner}
          onUsernameChange={(username) => setNewOwner({ ...newOwner, username })}
          onPasswordChange={(password) => setNewOwner({ ...newOwner, password })}
          onFullNameChange={(full_name) => setNewOwner({ ...newOwner, full_name })}
          onEmailChange={(email) => setNewOwner({ ...newOwner, email })}
          onRoleChange={(role) => setNewOwner({ ...newOwner, role })}
          onAdd={handleAddOwner}
        />
        <EditUserDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          userId={editingUserId}
          currentName={editingUserName}
          onSave={handleSaveEdit}
        />
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Tìm kiếm theo tên hoặc email..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          className="pl-10"
        />
      </div>

      {loading && (
        <p className="text-sm text-muted-foreground">Đang tải danh sách người dùng...</p>
      )}

      <div className="grid gap-4">
        {displayOwners.map((owner) => (
          <FarmOwnerCard
            key={owner.id}
            owner={owner}
            onToggleStatus={toggleStatus}
            onEdit={handleEdit}
            onNotify={(id) => toast.success("Đã gửi thông báo!")}
            onViewLocations={(id) => navigate(`/hive-locations/${id}`)}
          />
        ))}
        {!loading && displayOwners.length === 0 && (
          <p className="text-sm text-muted-foreground">Không có chủ trại nào để hiển thị.</p>
        )}
      </div>

      {showPagination && (
        <Pagination className="mt-6">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                onClick={(event) => {
                  event.preventDefault();
                  if (currentPage > 1) {
                    setCurrentPage(currentPage - 1);
                  }
                }}
              />
            </PaginationItem>
            {paginationRange.map((page, index) => (
              <PaginationItem key={`${page}-${index}`}>
                {typeof page === "number" ? (
                  <PaginationLink
                    href="#"
                    isActive={page === currentPage}
                    onClick={(event) => {
                      event.preventDefault();
                      setCurrentPage(page);
                    }}
                  >
                    {page}
                  </PaginationLink>
                ) : (
                  <PaginationEllipsis />
                )}
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href="#"
                className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                onClick={(event) => {
                  event.preventDefault();
                  if (currentPage < totalPages) {
                    setCurrentPage(currentPage + 1);
                  }
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
};

export default FarmOwners;
