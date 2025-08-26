
import express from 'express';
import bcrypt from 'bcryptjs';

// Export a function that takes supabase and returns the router
export default function createAdminRouter(supabase) {
  const router = express.Router();

  // Middleware to check admin role
  const requireAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    next();
  };

  // Dashboard stats
  router.get('/stats', requireAdmin, async (req, res) => {
  try {
    const [usersCount, storesCount, ratingsCount] = await Promise.all([
      supabase.from('users').select('id', { count: 'exact' }),
      supabase.from('stores').select('id', { count: 'exact' }),
      supabase.from('ratings').select('id', { count: 'exact' })
    ]);

    res.json({
      totalUsers: usersCount.count,
      totalStores: storesCount.count,
      totalRatings: ratingsCount.count
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

  // Get all users
  router.get('/users', requireAdmin, async (req, res) => {
  try {
    const { sort, order = 'asc' } = req.query;
    
    let query = supabase
      .from('users')
      .select(`
        id, name, email, address, role, created_at,
        stores(id, name, ratings(rating))
      `);

    if (sort) {
      query = query.order(sort, { ascending: order === 'asc' });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    const { data: users, error } = await query;

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    // Calculate store ratings for store owners
    const usersWithRatings = users.map(user => {
      if (user.role === 'store_owner' && user.stores.length > 0) {
        const store = user.stores[0];
        const ratings = store.ratings;
        const avgRating = ratings.length > 0 
          ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length 
          : 0;
        return { ...user, storeRating: avgRating.toFixed(1) };
      }
      return user;
    });

    res.json(usersWithRatings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

  // Get all stores
  router.get('/stores', requireAdmin, async (req, res) => {
  try {
    const { sort, order = 'asc' } = req.query;
    
    let query = supabase
      .from('stores')
      .select(`
        id, name, address, created_at,
        users(name, email),
        ratings(rating)
      `);

    if (sort) {
      query = query.order(sort, { ascending: order === 'asc' });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    const { data: stores, error } = await query;

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    // Calculate average ratings
    const storesWithRatings = stores.map(store => {
      const ratings = store.ratings;
      const avgRating = ratings.length > 0 
        ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length 
        : 0;
      return { 
        ...store, 
        averageRating: avgRating.toFixed(1),
        totalRatings: ratings.length
      };
    });

    res.json(storesWithRatings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

  // Add new store
  router.post('/stores', requireAdmin, async (req, res) => {
  try {
    const { name, address, ownerEmail } = req.body;

    if (!name || !ownerEmail) {
      return res.status(400).json({ error: 'Store name and owner email are required' });
    }

    // Find owner
    const { data: owner } = await supabase
      .from('users')
      .select('id')
      .eq('email', ownerEmail)
      .eq('role', 'store_owner')
      .single();

    if (!owner) {
      return res.status(404).json({ error: 'Store owner not found' });
    }

    // Enforce one store per owner
    const { data: existingOwnerStore } = await supabase
      .from('stores')
      .select('id')
      .eq('owner_id', owner.id)
      .maybeSingle();

    if (existingOwnerStore) {
      return res.status(400).json({
        error: `This owner already has a store (id: ${existingOwnerStore.id}).`
      });
    }

    // Optionally prevent exact duplicate names
    const { count: nameDupCount, error: nameCheckError } = await supabase
      .from('stores')
      .select('id', { count: 'exact', head: true })
      .eq('name', name);

    if (nameCheckError) {
      return res.status(500).json({ error: nameCheckError.message });
    }

    if ((nameDupCount || 0) > 0) {
      return res.status(400).json({ error: 'A store with this name already exists.' });
    }

    // Create store
    const { data: store, error } = await supabase
      .from('stores')
      .insert({ name, address, owner_id: owner.id })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json(store);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

  // Add new user
  router.post('/users', requireAdmin, async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    // Validate inputs (reuse validation from main file)
    const nameError = name && (name.length < 20 || name.length > 60) 
      ? 'Name must be between 20 and 60 characters' : null;
    const emailError = !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) 
      ? 'Invalid email format' : null;
    const passwordError = !password || password.length < 8 || password.length > 16 ||
      !/[A-Z]/.test(password) || !/[^A-Za-z0-9]/.test(password)
      ? 'Password must be 8-16 chars with uppercase and special character' : null;

    if (nameError || emailError || passwordError) {
      return res.status(400).json({ 
        error: nameError || emailError || passwordError 
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const { data: user, error } = await supabase
      .from('users')
      .insert({
        name,
        email,
        password: hashedPassword,
        address,
        role
      })
      .select('id, name, email, address, role, created_at')
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


  // Delete a store by ID
  router.delete('/stores/:id', requireAdmin, async (req, res) => {
  try {
    const storeId = req.params.id;
    if (!storeId) {
      return res.status(400).json({ error: 'Store ID is required' });
    }

    // Delete the store
    const { error } = await supabase
      .from('stores')
      .delete()
      .eq('id', storeId);

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

  return router;
}