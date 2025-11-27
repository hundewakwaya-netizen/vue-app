// components/LessonsPage.js
// Component responsible for displaying and sorting lessons
export default {
  props: {
    lessons: Array,
    search: String,
    sortAttr: String,
    sortOrder: String
  },
  emits: ["update:search", "update:sortAttr", "update:sortOrder", "add"],
  template: `
    <div>
      <div class="d-flex mb-3 justify-content-between align-items-center">
        <div class="d-flex flex-wrap gap-2 flex-grow-1">
          <input
            class="form-control"
            style="min-width: 220px;"
            placeholder="Search lessons (search-as-you-type)"
            :value="search"
            @input="$emit('update:search', $event.target.value)"
          />

          <select
            class="form-select"
            style="width: 180px;"
            :value="sortAttr"
            @change="$emit('update:sortAttr', $event.target.value)"
          >
            <option value="subject">Subject</option>
            <option value="location">Location</option>
            <option value="price">Price</option>
            <option value="space">Spaces</option>
          </select>

          <div class="btn-group">
            <button
              class="btn btn-outline-secondary"
              :class="{ active: sortOrder === 'asc' }"
              @click="$emit('update:sortOrder', 'asc')"
            >
              Asc
            </button>
            <button
              class="btn btn-outline-secondary"
              :class="{ active: sortOrder === 'desc' }"
              @click="$emit('update:sortOrder', 'desc')"
            >
              Desc
            </button>
          </div>
        </div>
      </div>

      <div class="row">
        <div
          class="col-md-4 mb-3"
          v-for="lesson in lessons"
          :key="lesson._id"
        >
          <div class="card lesson-card">
            <div class="card-body">
              <h5 class="card-title mb-1">
                <i class="fa fa-book me-2"></i>{{ lesson.subject }}
              </h5>
              <p class="mb-1"><strong>Location:</strong> {{ lesson.location }}</p>
              <p class="mb-1"><strong>Price:</strong> £{{ lesson.price }}</p>
              <p class="mb-1"><strong>Spaces:</strong> {{ lesson.space }}</p>

              <button
                class="btn btn-primary btn-sm mt-2"
                :disabled="lesson.space === 0"
                @click="$emit('add', lesson)"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
};
