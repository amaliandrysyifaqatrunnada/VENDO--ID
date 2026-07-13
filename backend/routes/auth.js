import express from 'express';
import { supabase } from '../config/supabase.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @desc    Register a new user & create a profile in the users table
// @route   POST /api/auth/signup
// @access  Public
router.post('/signup', async (req, res) => {
  const { email, password, full_name, phone, role } = req.body;

  if (!email || !password || !full_name) {
    return res.status(400).json({ message: 'Email, password, and full name are required' });
  }

  try {
    // 1. Sign up user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name,
          phone
        }
      }
    });

    if (authError) {
      return res.status(400).json({ message: authError.message });
    }

    const authUser = authData.user;
    if (!authUser) {
      return res.status(400).json({ message: 'Signup failed. Please try again.' });
    }

    // Validate role
    const finalRole = ['admin', 'user'].includes(role) ? role : 'user';

    // 2. Save user profile details to the public.users table in Supabase PostgreSQL
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .insert([
        {
          id: authUser.id,
          email: authUser.email,
          full_name,
          phone: phone || null,
          role: finalRole
        }
      ])
      .select()
      .single();

    if (profileError) {
      console.error('Error inserting profile in public.users:', profileError);
      return res.status(400).json({ 
        message: 'Auth succeeded, but profile creation failed: ' + profileError.message 
      });
    }

    res.status(201).json({
      user: profile,
      token: authData.session?.access_token || null,
      session: authData.session
    });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ message: 'Server error during signup' });
  }
});

// @desc    Authenticate user & return JWT session token
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    // 1. Authenticate with Supabase Auth
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      return res.status(400).json({ message: error.message });
    }

    // 2. Retrieve profile details from public.users table
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (profileError) {
      console.error('Profile fetch error:', profileError);
      // Fallback in case profile doesn't exist in public.users
      return res.status(200).json({
        user: {
          id: data.user.id,
          email: data.user.email,
          full_name: data.user.user_metadata?.full_name || 'User',
          role: 'user'
        },
        token: data.session.access_token,
        session: data.session
      });
    }

    res.status(200).json({
      user: profile,
      token: data.session.access_token,
      session: data.session
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// @desc    Get logged in user profile details
// @route   GET /api/auth/me
// @access  Private
router.get('/me', protect, (req, res) => {
  res.status(200).json({ user: req.user });
});

export default router;
