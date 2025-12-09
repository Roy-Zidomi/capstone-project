const API_BASE = 'http://localhost:3000/api';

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

    handleCourseSelect(courseId, courseName) {
        alert(`Course selected: ${courseName} (ID: ${courseId})\n\nNote: Course detail page not yet implemented.`);
        this.input.value = '';
        this.hideDropdown();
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
