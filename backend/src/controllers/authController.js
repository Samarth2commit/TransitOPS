const supabase = require('../config/supabase');

const syncUser = async (req, res) => {
  try {
    const { uid, email, name } = req.user;

    // Check if user exists
    const { data: existingUser, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('firebase_uid', uid)
      .single();

    if (existingUser) {
      return res.status(200).json({ message: 'User synced successfully', user: existingUser });
    }

    // Create user if not exists
    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert([
        { 
          firebase_uid: uid, 
          email: email, 
          name: name || email.split('@')[0],
          role: 'Fleet Manager' // Default for hackathon
        }
      ])
      .select()
      .single();

    if (insertError) throw insertError;

    res.status(201).json({ message: 'User created and synced', user: newUser });

  } catch (error) {
    console.error('Error syncing user:', error);
    res.status(500).json({ error: 'Failed to sync user data' });
  }
};

module.exports = { syncUser };
