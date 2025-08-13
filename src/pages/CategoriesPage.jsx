import React, { useEffect, useState } from 'react';
import axios from '../axios';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Divider,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  useTheme,
  Select,
  FormControl,
  InputLabel,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', type: 'income' });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [filter, setFilter] = useState('all'); 
  const theme = useTheme();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/categories');
      setCategories(res.data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddClick = () => {
    setEditingId(null);
    setFormData({ name: '', type: 'income' });
    setError('');
    setDialogOpen(true);
  };

  const handleEditClick = (category) => {
    setEditingId(category.id);
    setFormData({ name: category.name, type: category.type });
    setError('');
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;

    try {
      await axios.delete(`/categories/${id}`);
      const updated = categories.filter((c) => c.id !== id);
      setCategories(updated);
      setCurrentPage(1);
    } catch (error) {
      alert('Failed to delete category.');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      setError('Name is required');
      return;
    }
    if (!['income', 'expense'].includes(formData.type)) {
      setError('Type must be income or expense');
      return;
    }

    try {
      if (editingId) {
        const res = await axios.put(`/categories/${editingId}`, formData);
        setCategories(categories.map(c => (c.id === editingId ? res.data : c)));
      } else {
        const res = await axios.post('/categories', formData);
        setCategories([res.data, ...categories]);
      }
      setDialogOpen(false);
      setCurrentPage(1);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to save category');
    }
  };

  // Filter categories based on the selected type
  const filteredCategories = filter === 'all'
    ? categories
    : categories.filter((category) => category.type === filter);

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentCategories = filteredCategories.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);

  return (
    <Box maxWidth={600} mx="auto" p={2} borderRadius={3}
      boxShadow={3} bgcolor="primary.light">
      <Typography
        variant="h4"
        mt={6}
        ml={26}
        gutterBottom
        sx={{ color: 'text.primary', fontWeight: 'bold' }}
      >
        Categories
      </Typography>

      {/* Filter Section */}
     <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2 }}>
  <FormControl sx={{ minWidth: 440 }}>
    <InputLabel>Filter by Type</InputLabel>
    <Select
      value={filter}
      onChange={(e) => setFilter(e.target.value)}
      label="Filter by Type"
    >
      <MenuItem value="all">All</MenuItem>
      <MenuItem value="income">Income</MenuItem>
      <MenuItem value="expense">Expense</MenuItem>
    </Select>
  </FormControl>

  <Button
    variant="contained"
    onClick={handleAddClick}
    sx={{
      bgcolor: 'primary.main',
      '&:hover': { bgcolor: 'primary.dark' },
      height: '56px' // match Select height
    }}
  >
    Add Category
  </Button>
</Box>
      {loading ? (
        <Typography color="text.secondary">Loading categories...</Typography>
      ) : filteredCategories.length === 0 ? (
        <Typography color="text.secondary">No categories found.</Typography>
      ) : (
        <>
          <List sx={{ bgcolor: 'background.paper', borderRadius: 2, boxShadow: 3 }}>
            {currentCategories.map((category) => (
              <React.Fragment key={category.id}>
                <ListItem
                  secondaryAction={
                    <>
                      <IconButton
                        edge="end"
                        aria-label="edit"
                        onClick={() => handleEditClick(category)}
                        sx={{ color: 'primary.main' }}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        edge="end"
                        aria-label="delete"
                        onClick={() => handleDelete(category.id)}
                        sx={{ color: 'primary.dark' }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </>
                  }
                >
                  <ListItemText
                    primary={category.name}
                    sx={{ color: 'text.secondary' }}
                    secondary={category.type.charAt(0).toUpperCase() + category.type.slice(1)}
                  />
                </ListItem>
                <Divider />
              </React.Fragment>
            ))}
          </List>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <Box display="flex" justifyContent="center" alignItems="center" mt={2}>
              <Button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <Typography variant="body1" mx={2}>
                Page {currentPage} of {totalPages}
              </Typography>
              <Button
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </Box>
          )}
        </>
      )}

      {/* Dialog for add/edit */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
        <DialogTitle sx={{ bgcolor: 'background.paper', color: 'text.primary' }}>
          {editingId ? 'Edit Category' : 'Add Category'}
        </DialogTitle>
        <DialogContent sx={{ pt: 1, bgcolor: 'background.default' }}>
          <TextField
            autoFocus
            margin="dense"
            label="Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            fullWidth
            sx={{ bgcolor: 'background.paper' }}
          />
          <TextField
            select
            label="Type"
            name="type"
            value={formData.type}
            onChange={handleChange}
            fullWidth
            margin="dense"
            sx={{ bgcolor: 'background.paper' }}
          >
            <MenuItem value="income">Income</MenuItem>
            <MenuItem value="expense">Expense</MenuItem>
          </TextField>
          {error && (
            <Typography color="error" variant="body2" sx={{ mt: 1 }}>
              {error}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ bgcolor: 'background.paper' }}>
          <Button onClick={() => setDialogOpen(false)} color="primary">
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            color="primary"
          >
            {editingId ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
      
    </Box>
  );
};

export default CategoriesPage;
