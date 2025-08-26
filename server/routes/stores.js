import express from 'express';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Get all stores with ratings
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    
    let query = supabase
      .from('stores')
      .select(`
        id, name, address, created_at,
        ratings(rating, user_id, users(name))
      `);

    if (search) {
      query = query.or(`name.ilike.%${search}%,address.ilike.%${search}%`);
    }

    const { data: stores, error } = await query.order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    // Calculate average ratings and user's rating
    const storesWithRatings = stores.map(store => {
      const ratings = store.ratings;
      const avgRating = ratings.length > 0 
        ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length 
        : 0;
      
      const userRating = req.user 
        ? ratings.find(r => r.user_id === req.user.userId)?.rating || null
        : null;

      return { 
        ...store, 
        averageRating: Number(avgRating.toFixed(1)),
        totalRatings: ratings.length,
        userRating,
        ratings: undefined // Remove detailed ratings from response
      };
    });

    res.json(storesWithRatings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Submit or update rating
router.post('/:storeId/ratings', async (req, res) => {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    // Check if store exists
    const { data: store } = await supabase
      .from('stores')
      .select('id')
      .eq('id', storeId)
      .single();

    if (!store) {
      return res.status(404).json({ error: 'Store not found' });
    }

    // Upsert rating
    const { data, error } = await supabase
      .from('ratings')
      .upsert({
        user_id: req.user.userId,
        store_id: storeId,
        rating
      }, { onConflict: 'user_id,store_id' })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;