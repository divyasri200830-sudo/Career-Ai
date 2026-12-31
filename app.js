
/* ========================================
   CAREERAI - MAIN APP JS
   Optimized Navigation & Authentication
======================================== */

// ========================================
// LOCAL STORAGE
// ========================================

const store = {
  get(k, f = null) {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? f;
    } catch {
      return f;
    }
  },

  set(k, v) {
    localStorage.setItem(k, JSON.stringify(v));
  }
};

// ========================================
// SUPABASE CONNECTION
// ========================================

const supabaseClient = window.supabase.createClient(
  window.CAREERAI_SUPABASE_URL,
  window.CAREERAI_SUPABASE_PUBLISHABLE_KEY
);

// ========================================
// LOGOUT
// ========================================

async function logout() {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    toast('Logout failed. Please try again.');
    return;
  }

  location.replace('login.html');
}

// ========================================
// USER ROLE
// ========================================

async function getUserRole(userId) {
  const { data, error } = await supabaseClient
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.error('Role loading error:', error);
    return null;
  }

  return String(data?.role || '').trim().toUpperCase();
}

// ========================================
// ADMIN ACCESS CHECK
// ========================================

async function checkAdmin() {
  const {
    data: { user },
    error
  } = await supabaseClient.auth.getUser();

  if (error || !user) {
    location.replace('login.html');
    return false;
  }

  const role = await getUserRole(user.id);

  if (!['OWNER ADMIN', 'ADMIN'].includes(role)) {
    alert('Access denied! Admins only.');
    location.replace('index.html');
    return false;
  }

  return true;
}

// ========================================
// NAVIGATION
// ========================================

function nav(active, user) {
  const header = document.querySelector('header');

  if (!header || !user) return;

  const metadata = user.user_metadata || {};

  const name =
    metadata.full_name ||
    metadata.name ||
    metadata.display_name ||
    user.email?.split('@')[0] ||
    'User';

  const avatar =
    metadata.avatar_url ||
    metadata.picture ||
    '';

  const initial =
    name.trim().charAt(0).toUpperCase() || 'U';

  // Render navigation immediately
  header.innerHTML = `
    <nav class="nav container">

      <a class="brand" href="index.html">
        <b>↗</b> CareerAI
      </a>

      <div class="navlinks">

        <a class="${active === 'profile' ? 'active' : ''}"
           href="profile.html">Profile</a>

        <a class="${active === 'resume' ? 'active' : ''}"
           href="resume.html">Resume</a>

        <a class="${active === 'jobs' ? 'active' : ''}"
           href="jobs.html">Find jobs</a>

        <a class="${active === 'tracker' ? 'active' : ''}"
           href="tracker.html">Applications</a>

        <span id="adminNavSlot"></span>

      </div>

      <div class="nav-user">

        <div class="nav-avatar nav-initial"
             id="navAvatar">${initial}</div>

        <span class="nav-user-name" id="navUserName"></span>

        <button class="user-btn" id="navLogout">
          Log out
        </button>

      </div>

    </nav>
  `;

  // Display user name
  const nameElement = document.getElementById('navUserName');

  if (nameElement) {
    nameElement.textContent = name;
  }

  // Logout event
  document.getElementById('navLogout')
    ?.addEventListener('click', logout);

  // Profile image
  if (avatar) {
    const avatarElement = document.getElementById('navAvatar');

    const img = document.createElement('img');

    img.src = avatar;
    img.alt = 'Profile photo';
    img.className = 'nav-avatar';

    img.onerror = () => {
      avatarElement.replaceChildren(
        document.createTextNode(initial)
      );

      avatarElement.classList.add('nav-initial');
    };

    avatarElement.classList.remove('nav-initial');
    avatarElement.replaceChildren(img);
  }

  // Admin check runs in background
  loadAdminNavigation(user.id);
}

// ========================================
// ADMIN NAVIGATION - BACKGROUND
// ========================================

async function loadAdminNavigation(userId) {
  const slot = document.getElementById('adminNavSlot');

  if (!slot) return;

  const role = await getUserRole(userId);

  // Prevent adding button to an old page
  if (!document.contains(slot)) return;

  const isAdmin = ['OWNER ADMIN', 'ADMIN'].includes(role);

  if (!isAdmin) return;

  const link = document.createElement('a');

  link.href = 'admin.html';
  link.className = 'admin-nav-link';
  link.textContent = 'Admin Dashboard ↗';

  slot.appendChild(link);
}

// ========================================
// AUTHENTICATION SHELL
// ========================================

async function initShell(active) {
  const {
    data: { session },
    error
  } = await supabaseClient.auth.getSession();

  if (error || !session) {
    location.replace('login.html');
    return false;
  }

  // Navigation does not wait for role query
  nav(active, session.user);

  return true;
}

// ========================================
// ADMIN INITIALIZATION
// ========================================

async function initAdmin() {
  const allowed = await checkAdmin();

  if (!allowed) return false;

  return true;
}

// ========================================
// TOAST NOTIFICATION
// ========================================

function toast(message) {
  let el = document.querySelector('.toast');

  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    document.body.appendChild(el);
  }

  el.textContent = message;
  el.classList.add('show');

  setTimeout(() => {
    el.classList.remove('show');
  }, 2500);
}
