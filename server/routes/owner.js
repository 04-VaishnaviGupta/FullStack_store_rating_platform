import express from 'express';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Middleware to check store owner role
const requireStoreOwner = (req, res, next) => {
  if (req.user.role !== 'store_owner') {
    return res.status(403).json({ error: 'Store owner access required' });
  }
  next();
};

// Get store owner's store and ratings
router.get('/dashboard', requireStoreOwner, async (req, res) => {
  try {
    // Get owner's store
    const { data: store } = await supabase
      .from('stores')
      .select(`
        id, name, address,
        ratings(rating, created_at, users(name))
      `)
      .eq('owner_id', req.user.userId)
      .single();

    if (!store) {
      return res.json({ 
        hasStore: false,
        message: 'No store assigned to your account. Please contact admin.'
      });
    }

    const ratings = store.ratings;
    const avgRating = ratings.length > 0 
      ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length 
      : 0;

    res.json({
      hasStore: true,
      store: {
        ...store,
        averageRating: Number(avgRating.toFixed(1)),
        totalRatings: ratings.length
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;