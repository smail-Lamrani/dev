import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, Button, StyleSheet } from 'react-native';
import { getAllTransactions, getCategories, addCategory, updateCategory, deleteCategory } from '../controllers/TransactionController';

const HomeScreen = ({ navigation }) => {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchTransactions();
    fetchCategories();
  }, []);

  const fetchTransactions = async () => {
    try {
      const response = await getAllTransactions();
      if (response.success) {
        setTransactions(response.data);
      } else {
        console.error('Failed to fetch transactions:', response.error);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await getCategories();
      if (response.success) {
        setCategories(response.data);
      } else {
        console.error('Failed to fetch categories:', response.error);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleAddCategory = () => {
    navigation.navigate('CategoryManagementScreen', {
      mode: 'add',
      onCategoryAdded: (newCategory) => {
        setCategories([...categories, newCategory]);
      },
    });
  };

  const handleEditCategory = (category) => {
    navigation.navigate('CategoryManagementScreen', {
      mode: 'edit',
      category,
      onCategoryUpdated: (updatedCategory) => {
        const updatedCategories = categories.map((c) =>
          c.id === updatedCategory.id ? updatedCategory : c
        );
        setCategories(updatedCategories);
      },
    });
  };

  const handleDeleteCategory = async (categoryId) => {
    try {
      const response = await deleteCategory(categoryId);
      if (response.success) {
        setCategories(categories.filter((c) => c.id !== categoryId));
      } else {
        console.error('Failed to delete category:', response.error);
      }
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };

  const renderTransactionItem = ({ item }) => (
    <View style={styles.transactionItem}>
      <Text>{item.amount}</Text>
      <Text>{item.category}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderTransactionItem}
      />
      <Button title="Add Transaction" onPress={() => navigation.navigate('TransactionForm')} />
      <Button title="Manage Categories" onPress={handleAddCategory} />
      {categories.length > 0 && (
        <View style={styles.categoriesContainer}>
          <Text>Categories:</Text>
          <FlatList
            data={categories}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View style={styles.categoryItem}>
                <Text>{item.name}</Text>
                <Button title="Edit" onPress={() => handleEditCategory(item)} />
                <Button title="Delete" onPress={() => handleDeleteCategory(item.id)} />
              </View>
            )}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoriesContainer: {
    marginTop: 24,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
});

export default HomeScreen;