import CONFIG from '../config.js';
const API_BASE = CONFIG.API_BASE;

class CourseSearch {
    constructor(inputElement) {
        this.input = inputElement;
        this.dropdown = null;
        this.debounceTimer = null;
        this.isLoading = false;

        this.init();
    }

    init() {
        this.createDropdown();
        this.attachEventListeners();
    }

    createDropdown() {
        const dropdown = document.createElement('div');
        dropdown.className = 'search-dropdown';
        dropdown.style.display = 'none';

        this.input.parentElement.style.position = 'relative';
        this.input.parentElement.appendChild(dropdown);
        this.dropdown = dropdown;
    }

    attachEventListeners() {
        this.input.addEventListener('input', (e) => {
            this.handleInput(e.target.value);
        });

        this.input.addEventListener('focus', () => {
            if (this.dropdown.innerHTML) {
                this.dropdown.style.display = 'block';
            }
        });

        document.addEventListener('click', (e) => {
            if (!this.input.contains(e.target) && !this.dropdown.contains(e.target)) {
                this.hideDropdown();
            }
        });
    }

    handleInput(value) {
        clearTimeout(this.debounceTimer);

        if (!value || value.trim().length === 0) {
            this.hideDropdown();
            return;
        }

        this.debounceTimer = setTimeout(() => {
            this.searchCourses(value.trim());
        }, 300);
    }

    async searchCourses(query) {
        if (this.isLoading) return;

        this.isLoading = true;
        this.showLoading();

        try {
            const response = await fetch(`${API_BASE}/courses/search?q=${encodeURIComponent(query)}`);
            const result = await response.json();

            if (result.success) {
                this.displayResults(result.data);
            } else {
                this.showError('Failed to search courses');
            }
        } catch (error) {
            console.error('Search error:', error);
            this.showError('Network error');
        } finally {
            this.isLoading = false;
        }
    }

    showLoading() {
        this.dropdown.innerHTML = `
      <div class="search-loading">
        <span>Searching...</span>
      </div>
    `;
        this.dropdown.style.display = 'block';
    }

    displayResults(courses) {
        if (courses.length === 0) {
            this.dropdown.innerHTML = `
        <div class="search-empty">
          <span>No courses found</span>
        </div>
      `;
            this.dropdown.style.display = 'block';
            return;
        }

        const resultsHTML = courses.map(course => `
      <div class="search-result-item" data-course-id="${course.course_id}">
        <div class="search-result-title">${course.course_name}</div>
        <div class="search-result-meta">
          <span class="search-result-path">${course.learning_path_name}</span>
          <span class="search-result-level">${course.course_level_str}</span>
          <span class="search-result-hours">${course.hours_to_study}h</span>
        </div>
      </div>
    `).join('');

        this.dropdown.innerHTML = resultsHTML;
        this.dropdown.style.display = 'block';

        this.dropdown.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('click', () => {
                const courseId = item.dataset.courseId;
                const courseName = item.querySelector('.search-result-title').textContent;
                this.handleCourseSelect(courseId, courseName);
            });
        });
    }

    showError(message) {
        this.dropdown.innerHTML = `
      <div class="search-error">
        <span>${message}</span>
      </div>
    `;
        this.dropdown.style.display = 'block';
    }

    hideDropdown() {
        this.dropdown.style.display = 'none';
    }

    async handleCourseSelect(courseId, courseName) {
        this.input.value = '';
        this.hideDropdown();

        // Show loading modal
        this.showModal(`
            <div class="course-modal-loading">
                <div class="modal-spinner"></div>
                <p>Memuat detail kursus...</p>
            </div>
        `);

        try {
            const response = await fetch(`${API_BASE}/courses/${courseId}`);
            const result = await response.json();

            if (result.success) {
                this.renderCourseModal(result.data);
            } else {
                this.showModal(`
                    <div class="course-modal-error">
                        <span class="error-icon">❌</span>
                        <p>Gagal memuat detail kursus</p>
                        <button class="modal-close-btn" onclick="this.closest('.course-modal-overlay').remove()">Tutup</button>
                    </div>
                `);
            }
        } catch (error) {
            console.error('Error fetching course details:', error);
            this.showModal(`
                <div class="course-modal-error">
                    <span class="error-icon">❌</span>
                    <p>Terjadi kesalahan jaringan</p>
                    <button class="modal-close-btn" onclick="this.closest('.course-modal-overlay').remove()">Tutup</button>
                </div>
            `);
        }
    }

    showModal(content) {
        // Remove existing modal if any
        const existingModal = document.querySelector('.course-modal-overlay');
        if (existingModal) {
            existingModal.remove();
        }

        const modalOverlay = document.createElement('div');
        modalOverlay.className = 'course-modal-overlay';
        modalOverlay.innerHTML = `
            <div class="course-modal">
                ${content}
            </div>
        `;

        // Close on overlay click
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                modalOverlay.remove();
            }
        });

        // Close on Escape key
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                modalOverlay.remove();
                document.removeEventListener('keydown', handleEscape);
            }
        };
        document.addEventListener('keydown', handleEscape);

        document.body.appendChild(modalOverlay);
    }

    renderCourseModal(course) {
        const levelLabels = {
            '1': 'Dasar',
            '2': 'Pemula',
            '3': 'Menengah',
            '4': 'Mahir',
            '5': 'Profesional'
        };

        const levelLabel = levelLabels[course.course_level_str] || course.course_level_str;

        const tutorialListHTML = course.tutorials && course.tutorials.length > 0
            ? course.tutorials.map((t, index) => `
                <li class="tutorial-item">
                    <span class="tutorial-number">${index + 1}</span>
                    <span class="tutorial-title">${t.tutorial_title}</span>
                </li>
            `).join('')
            : '<li class="tutorial-empty">Belum ada tutorial tersedia</li>';

        const modalContent = `
            <button class="modal-close-x" onclick="this.closest('.course-modal-overlay').remove()">&times;</button>
            
            <div class="course-modal-header">
                <h2 class="course-modal-title">${course.course_name}</h2>
                <div class="course-modal-meta">
                    <span class="meta-badge path-badge">${course.learning_path_name}</span>
                    <span class="meta-badge level-badge level-${course.course_level_str}">${levelLabel}</span>
                    <span class="meta-badge hours-badge">⏱ ${course.hours_to_study} jam</span>
                </div>
            </div>
            
            <div class="course-modal-body">
                <div class="tutorials-section">
                    <h3 class="tutorials-header">
                        📚 Daftar Materi 
                        <span class="tutorial-count">(${course.total_tutorials} Tutorial)</span>
                    </h3>
                    <ul class="tutorials-list">
                        ${tutorialListHTML}
                    </ul>
                </div>
            </div>
            
            <div class="course-modal-footer">
                <button class="modal-close-btn" onclick="this.closest('.course-modal-overlay').remove()">Tutup</button>
            </div>
        `;

        this.showModal(modalContent);
    }
}

// Initialize search on all search inputs
document.addEventListener('DOMContentLoaded', () => {
    const searchInputs = document.querySelectorAll('.search-input');
    searchInputs.forEach(input => {
        new CourseSearch(input);
    });
});

export default CourseSearch;

