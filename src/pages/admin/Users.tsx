import { useState, useEffect } from "react";
import { Search, Shield, ShieldOff, Crown, GraduationCap, HeadphonesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth, type AppRole } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/admin/AdminLayout";
import type { Tables } from "@/integrations/supabase/types";

type Profile = Tables<"profiles">;

interface UserWithRole extends Profile {
  role?: AppRole;
}

const ROLE_CONFIG: Record<AppRole, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: React.ReactNode }> = {
  super_admin: { label: "Super Admin", variant: "destructive", icon: <Crown className="w-3 h-3 mr-1" /> },
  admin: { label: "Admin", variant: "default", icon: <Shield className="w-3 h-3 mr-1" /> },
  instructor: { label: "Instructor", variant: "outline", icon: <GraduationCap className="w-3 h-3 mr-1" /> },
  support: { label: "Support", variant: "secondary", icon: <HeadphonesIcon className="w-3 h-3 mr-1" /> },
  user: { label: "Student", variant: "secondary", icon: null },
};

const Users = () => {
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { toast } = useToast();
  const { isSuperAdmin, logAudit } = useAuth();

  const fetchUsers = async () => {
    setLoading(true);
    const { data: profiles } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
    const { data: roles } = await supabase.from("user_roles").select("*");

    const usersWithRoles = (profiles || []).map((profile) => {
      const userRole = roles?.find((r) => r.user_id === profile.user_id);
      return { ...profile, role: (userRole?.role || "user") as AppRole };
    });

    setUsers(usersWithRoles);
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  const changeUserRole = async (targetUser: UserWithRole, newRole: AppRole) => {
    // Only super_admins can assign super_admin or admin roles
    if ((newRole === "super_admin" || newRole === "admin") && !isSuperAdmin) {
      toast({ title: "Permission denied", description: "Only super admins can assign admin roles", variant: "destructive" });
      return;
    }
    // Cannot change own role
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    if (currentUser?.id === targetUser.user_id) {
      toast({ title: "Error", description: "You cannot change your own role", variant: "destructive" });
      return;
    }

    const { error } = await supabase
      .from("user_roles")
      .update({ role: newRole })
      .eq("user_id", targetUser.user_id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      await logAudit("role_change", "user", targetUser.user_id, {
        previous_role: targetUser.role,
        new_role: newRole,
        target_name: targetUser.full_name,
      });
      toast({ title: "Success", description: `Role updated to ${ROLE_CONFIG[newRole].label}` });
      fetchUsers();
    }
  };

  const filteredUsers = users.filter((u) =>
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.user_id.toLowerCase().includes(search.toLowerCase())
  );

  const getInitials = (name: string | null) => {
    if (!name) return "U";
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  // Available roles for assignment depend on current user's role
  const assignableRoles: AppRole[] = isSuperAdmin
    ? ["super_admin", "admin", "instructor", "support", "user"]
    : ["instructor", "support", "user"];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Users</h1>
          <p className="text-muted-foreground">Manage user accounts and permissions</p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Change Role</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((u) => {
                    const rc = ROLE_CONFIG[u.role || "user"];
                    return (
                      <TableRow key={u.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarImage src={u.avatar_url || undefined} />
                              <AvatarFallback className="bg-primary/10 text-primary">{getInitials(u.full_name)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{u.full_name || "Unknown User"}</p>
                              <p className="text-sm text-muted-foreground font-mono">{u.user_id.slice(0, 8)}...</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={rc.variant}>{rc.icon}{rc.label}</Badge>
                        </TableCell>
                        <TableCell>{new Date(u.created_at).toLocaleDateString()}</TableCell>
                        <TableCell className="text-right">
                          <Select value={u.role || "user"} onValueChange={(val) => changeUserRole(u, val as AppRole)}>
                            <SelectTrigger className="w-[140px] ml-auto">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {assignableRoles.map((role) => (
                                <SelectItem key={role} value={role}>{ROLE_CONFIG[role].label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {filteredUsers.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No users found</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default Users;
