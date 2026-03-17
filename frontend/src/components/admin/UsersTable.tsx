import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Box,
  useTheme,
  Button,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Alert,
  Snackbar,
  TablePagination
} from '@mui/material';
import { UserProfile, authService } from '../../services/authService';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Refresh, Edit, Delete } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';

interface UsersTableProps {
  users: UserProfile[];
  onRefresh: () => void;
}

export const UsersTable: React.FC<UsersTableProps> = ({ users, onRefresh }) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const { profile: currentUser } = useAuth();
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [openRoleDialog, setOpenRoleDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const formatDate = (date: any) => {
    if (!date) return '-';
    try {
      if (date.toDate && typeof date.toDate === 'function') {
        return format(date.toDate(), 'dd MMMM yyyy, HH:mm', { locale: tr });
      }
      if (date instanceof Date) {
        return format(date, 'dd MMMM yyyy, HH:mm', { locale: tr });
      }
      return format(new Date(date), 'dd MMMM yyyy, HH:mm', { locale: tr });
    } catch (error) {
      console.error('Date formatting error:', error);
      return '-';
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser?.email) return;

    try {
      setLoading(true);
      await authService.deleteUserProfile(selectedUser.email);
      setSuccess(t('admin.notifications.deleteSuccess'));
      onRefresh();
    } catch (err: any) {
      const errorMessage = err.message === 'Kullanıcı bulunamadı' 
        ? t('admin.notifications.userNotFound')
        : t('admin.notifications.deleteError');
      setError(errorMessage);
      console.error('Error deleting user:', err);
    } finally {
      setLoading(false);
      setOpenDeleteDialog(false);
      setSelectedUser(null);
    }
  };

  const handleRoleChange = async () => {
    if (!selectedUser?.email) return;

    try {
      setLoading(true);
      const newRole = selectedUser.role === 'admin' ? 'user' : 'admin';
      await authService.updateUserRole(selectedUser.email, newRole);
      setSuccess(t('admin.notifications.roleUpdateSuccess'));
      onRefresh();
    } catch (err: any) {
      const errorMessage = err.message === 'Kullanıcı bulunamadı'
        ? t('admin.notifications.userNotFound')
        : t('admin.notifications.roleUpdateError');
      setError(errorMessage);
      console.error('Error updating user role:', err);
    } finally {
      setLoading(false);
      setOpenRoleDialog(false);
      setSelectedUser(null);
    }
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Hesaplanan pagination değerleri
  const paginatedUsers = users.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button
          variant="contained"
          color="primary"
          startIcon={<Refresh />}
          onClick={onRefresh}
          size="small"
        >
          {t('common.refresh')}
        </Button>
      </Box>

      <TableContainer component={Paper} elevation={0}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>{t('admin.table.firstName')}</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>{t('admin.table.lastName')}</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>{t('admin.table.email')}</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>{t('admin.table.role')}</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>{t('admin.table.createdAt')}</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>{t('admin.table.updatedAt')}</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>{t('admin.table.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  {t('admin.table.noUsers')}
                </TableCell>
              </TableRow>
            ) : (
              paginatedUsers.map((user: UserProfile, index: number) => (
                <TableRow 
                  key={index} 
                  hover
                  sx={{
                    '&:nth-of-type(odd)': {
                      backgroundColor: theme.palette.action.hover,
                    },
                  }}
                >
                  <TableCell>{user.firstName || '-'}</TableCell>
                  <TableCell>{user.lastName || '-'}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Chip 
                      label={user.role === 'admin' ? t('admin.table.adminRole') : t('admin.table.userRole')} 
                      color={user.role === 'admin' ? 'primary' : 'default'}
                      size="small"
                      sx={{ minWidth: 80 }}
                    />
                  </TableCell>
                  <TableCell>{formatDate(user.createdAt)}</TableCell>
                  <TableCell>{formatDate(user.updatedAt)}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Tooltip title={
                        user.email === currentUser?.email 
                          ? t('admin.tooltip.cantChangeOwnRole')
                          : t('admin.table.edit')
                      }>
                        <span>
                          <IconButton 
                            size="small" 
                            color="primary"
                            onClick={() => {
                              setSelectedUser(user);
                              setOpenRoleDialog(true);
                            }}
                            disabled={user.email === currentUser?.email}
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title={
                        user.email === currentUser?.email 
                          ? t('admin.tooltip.cantDeleteSelf')
                          : t('admin.table.delete')
                      }>
                        <span>
                          <IconButton 
                            size="small" 
                            color="error"
                            onClick={() => {
                              setSelectedUser(user);
                              setOpenDeleteDialog(true);
                            }}
                            disabled={user.email === currentUser?.email}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[10, 20, 30]}
          component="div"
          count={users.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage={t('admin.table.rowsPerPage')}
          labelDisplayedRows={({ from, to, count }) => 
            `${from}-${to} / ${count !== -1 ? count : `${t('admin.table.moreThan')} ${to}`}`
          }
        />
      </TableContainer>

      {/* Silme Onay Dialog */}
      <Dialog
        open={openDeleteDialog}
        onClose={() => {
          setOpenDeleteDialog(false);
          setSelectedUser(null);
        }}
      >
        <DialogTitle>{t('admin.dialog.deleteUser.title')}</DialogTitle>
        <DialogContent>
          <Typography>
            {`${selectedUser?.email} kullanıcısını silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => {
              setOpenDeleteDialog(false);
              setSelectedUser(null);
            }}
          >
            {t('admin.dialog.deleteUser.cancel')}
          </Button>
          <Button 
            onClick={handleDeleteUser} 
            color="error" 
            variant="contained"
            disabled={loading}
          >
            {t('admin.dialog.deleteUser.confirm')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Rol Değiştirme Dialog */}
      <Dialog
        open={openRoleDialog}
        onClose={() => {
          setOpenRoleDialog(false);
          setSelectedUser(null);
        }}
      >
        <DialogTitle>{t('admin.dialog.changeRole.title')}</DialogTitle>
        <DialogContent>
          <Typography>
            {`${selectedUser?.email} kullanıcısının rolünü ${
              selectedUser?.role === 'admin' 
                ? t('admin.table.userRole') 
                : t('admin.table.adminRole')
            } olarak değiştirmek istediğinizden emin misiniz?`}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => {
              setOpenRoleDialog(false);
              setSelectedUser(null);
            }}
          >
            {t('admin.dialog.changeRole.cancel')}
          </Button>
          <Button 
            onClick={handleRoleChange} 
            color="primary" 
            variant="contained"
            disabled={loading}
          >
            {t('admin.dialog.changeRole.confirm')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Bildirimler */}
      <Snackbar
        open={!!success}
        autoHideDuration={3000}
        onClose={() => setSuccess(null)}
      >
        <Alert severity="success" sx={{ width: '100%' }}>
          {success}
        </Alert>
      </Snackbar>

      <Snackbar
        open={!!error}
        autoHideDuration={3000}
        onClose={() => setError(null)}
      >
        <Alert severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
    </>
  );
}; 