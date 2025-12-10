import { getToken, clearAuth } from '../../utils/storage.js';
import { showConfirm, showToast } from '../../utils/notification.js';

import CONFIG from '../config.js';
const API_BASE = CONFIG.API_BASE;

class ProfileDropdown {
  constructor() {
    this.dropdown = null;
    this.profileData = null;
    this.isOpen = false;
    this.init();
  }

  async init() {
    await this.fetchProfileData();
    this.createDropdown();
    this.attachEventListeners();
  }

  async fetchProfileData() {
    try {
      const token = getToken();
      if (!token) {
        window.location.href = '../pages/index.html';
        return;
      }

      const response = await fetch(`${API_BASE}/user/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch profile');
      }

      const result = await response.json();
      this.profileData = result.data;
    } catch (error) {
      console.error('Error fetching profile:', error);
      // Use fallback data if API fails
      this.profileData = {
        info: { name: 'User', email: 'user@example.com' },
        stats: { total_courses: 0, completed_courses: 0 },
        badges: []
      };
    }
  }

  createDropdown() {
    // Create dropdown container
    const dropdownHTML = `
      <div class="profile-dropdown-container">
        <div class="profile-dropdown-content">
          <!-- Header Section -->
          <div class="profile-dropdown-header">
            <div class="profile-avatar">
              ${this.getInitials(this.profileData.info.name)}
            </div>
            <div class="profile-info">
              <h3 class="profile-name">${this.profileData.info.name}</h3>
              <p class="profile-email">${this.profileData.info.email}</p>
            </div>
          </div>

          <!-- Stats Section -->
          <div class="profile-stats">
            <div class="stat-item">
              <div class="stat-details">
                <span class="stat-value">${this.profileData.stats.total_courses}</span>
                <span class="stat-label">Total Kelas</span>
              </div>
            </div>
            <div class="stat-item">
              <div class="stat-details">
                <span class="stat-value">${this.profileData.stats.completed_courses}</span>
                <span class="stat-label">Kelas Selesai</span>
              </div>
            </div>
          </div>

          <!-- Badges Section -->
          ${this.renderBadges()}

          <!-- Actions Section -->
          <div class="profile-actions">
            <button class="profile-action-btn edit-profile-btn">
              Edit Profil
            </button>
            <button class="profile-action-btn logout-btn">
              Logout
            </button>
          </div>
        </div>
      </div>
    `;

    // Insert dropdown after profile image
    const profileImg = document.getElementById('user-info');
    if (profileImg) {
      profileImg.insertAdjacentHTML('afterend', dropdownHTML);
      this.dropdown = document.querySelector('.profile-dropdown-container');
    }
  }

  renderBadges() {
    if (!this.profileData.badges || this.profileData.badges.length === 0) {
      return '';
    }

    const badgesHTML = this.profileData.badges.map(badge => `
      <div class="badge-item">
        <span class="badge-name">${badge}</span>
      </div>
    `).join('');

    return `
      <div class="profile-badges">
        <h4 class="badges-title">Achievements</h4>
        <div class="badges-list">
          ${badgesHTML}
        </div>
      </div>
    `;
  }

  getInitials(name) {
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  attachEventListeners() {
    // Toggle dropdown on profile image click
    const profileImg = document.getElementById('user-info');
    if (profileImg) {
      profileImg.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleDropdown();
      });
      profileImg.style.cursor = 'pointer';
    }

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (this.isOpen && !e.target.closest('.profile-dropdown-container') && !e.target.closest('#user-info')) {
        this.closeDropdown();
      }
    });

    // Edit profile button
    const editBtn = document.querySelector('.edit-profile-btn');
    if (editBtn) {
      editBtn.addEventListener('click', () => this.openEditModal());
    }

    // Logout button
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => this.handleLogout());
    }
  }

  toggleDropdown() {
    if (this.isOpen) {
      this.closeDropdown();
    } else {
      this.openDropdown();
    }
  }

  openDropdown() {
    if (this.dropdown) {
      this.dropdown.classList.add('active');
      this.isOpen = true;
    }
  }

  closeDropdown() {
    if (this.dropdown) {
      this.dropdown.classList.remove('active');
      this.isOpen = false;
    }
  }

  openEditModal() {
    this.closeDropdown();

    // Create modal
    const modalHTML = `
      <div class="profile-edit-modal" id="editProfileModal">
        <div class="modal-overlay"></div>
        <div class="modal-content">
          <div class="modal-header">
            <h2>Edit Profil</h2>
            <button class="modal-close" id="closeEditModal">&times;</button>
          </div>
          <div class="modal-body">
            <form id="editProfileForm">
              <div class="form-group">
                <label for="editName">Nama Lengkap</label>
                <input 
                  type="text" 
                  id="editName" 
                  class="form-input" 
                  value="${this.profileData.info.name}"
                  required
                />
              </div>
              <div class="form-group">
                <label for="editEmail">Email</label>
                <input 
                  type="email" 
                  id="editEmail" 
                  class="form-input" 
                  value="${this.profileData.info.email}"
                  disabled
                />
                <small class="form-hint">Email tidak dapat diubah</small>
              </div>
              <div class="form-actions">
                <button type="button" class="btn-cancel" id="cancelEdit">Batal</button>
                <button type="submit" class="btn-save">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Attach modal event listeners
    const modal = document.getElementById('editProfileModal');
    const closeBtn = document.getElementById('closeEditModal');
    const cancelBtn = document.getElementById('cancelEdit');
    const form = document.getElementById('editProfileForm');

    const closeModal = () => {
      modal.remove();
    };

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    modal.querySelector('.modal-overlay').addEventListener('click', closeModal);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      await this.handleProfileUpdate();
    });
  }

  async handleProfileUpdate() {
    const nameInput = document.getElementById('editName');
    const newName = nameInput.value.trim();

    if (!newName) {
      alert('Nama tidak boleh kosong');
      return;
    }

    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/user/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: newName })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        // Update local data
        this.profileData.info.name = newName;

        // Close modal
        document.getElementById('editProfileModal').remove();

        // Refresh dropdown
        this.dropdown.remove();
        this.createDropdown();
        this.attachEventListeners();

        alert('Profil berhasil diperbarui!');
      } else {
        throw new Error(result.error || 'Gagal memperbarui profil');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Terjadi kesalahan saat memperbarui profil');
    }
  }

  handleLogout() {
    showConfirm(
      'Apakah Anda yakin ingin keluar dari akun Anda?',
      () => {
        // On confirm
        clearAuth();
        showToast('Anda telah keluar. Sampai jumpa!', 'info');
        setTimeout(() => {
          window.location.href = '../pages/index.html';
        }, 1000);
      },
      null, // On cancel - do nothing
      {
        title: 'Konfirmasi Logout',
        confirmText: 'Ya, Keluar',
        cancelText: 'Batal',
        icon: '!'
      }
    );
  }
}

// Initialize profile dropdown when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new ProfileDropdown();
});

export default ProfileDropdown;
