// app.js
import LessonsPage from "./components/LessonsPage.js";
import CartPage from "./components/CartPage.js";
import { getLessons, postOrder, putLesson } from "./api.js";

// Vue is available globally from the <script> in index.html
const { createApp, ref, reactive, computed, onMounted } = Vue;

createApp({
  components: { LessonsPage, CartPage },

  setup() {
    const lessons = ref([]);
    const page = ref("lessons");
    const cart = ref([]);

    const search = ref("");
    const sortAttr = ref("subject");
    const sortOrder = ref("asc");

    const checkout = reactive({ name: "", phone: "" });
    const errors = reactive({ name: null, phone: null });

    // Computed property that handles search-as-you-type and sorting logic
    const displayedLessons = computed(() => {
      let arr = lessons.value.slice();
    // Search filter
      if (search.value.trim() !== "") {
        const q = search.value.toLowerCase();
        arr = arr.filter(l =>
          String(l.subject).toLowerCase().includes(q) ||
          String(l.location).toLowerCase().includes(q) ||
          String(l.price).toLowerCase().includes(q) ||
          String(l.space).toLowerCase().includes(q)
        );
      }
    //Sorting Logic
      arr.sort((a, b) => {
        let va = a[sortAttr.value];
        let vb = b[sortAttr.value];

        if (sortAttr.value === "price" || sortAttr.value === "space") {
          va = Number(va);
          vb = Number(vb);
        } else {
          va = String(va).toLowerCase();
          vb = String(vb).toLowerCase();
        }

        if (va < vb) return sortOrder.value === "asc" ? -1 : 1;
        if (va > vb) return sortOrder.value === "asc" ? 1 : -1;
        return 0;
      });

      return arr;
    });

    function addToCart(lesson) {
      if (lesson.space <= 0) return;
      lesson.space -= 1;

      const found = cart.value.find(i => i._id === lesson._id);
      if (found) found.qty += 1;
      else cart.value.push({ ...lesson, qty: 1 });
    }

    function removeFromCart(item) {
      const lesson = lessons.value.find(l => l._id === item._id);
      if (lesson) lesson.space += item.qty;
      cart.value = cart.value.filter(c => c._id !== item._id);
    }

    function updateName(value) {
      checkout.name = value;
      validate();
    }

    function updatePhone(value) {
      checkout.phone = value;
      validate();
    }

    function validate() {
      errors.name =
        checkout.name && /^[A-Za-z ]+$/.test(checkout.name)
          ? null
          : "Name must contain letters and spaces only";

      errors.phone =
        checkout.phone && /^\d+$/.test(checkout.phone)
          ? null
          : "Phone must contain numbers only";
    }

    const disableCheckout = computed(() => {
      return (
        cart.value.length === 0 ||
        !checkout.name ||
        !checkout.phone ||
        !!errors.name ||
        !!errors.phone
      );
    });

    const totalPrice = computed(() =>
      cart.value.reduce((sum, item) => sum + item.price * item.qty, 0)
    );

        function submitOrder() {
      // run existing validation
      validate();

      // ❌ If invalid, show clear message and DO NOT hit backend
      if (disableCheckout.value) {
        alert("Invalid order: name, phone and at least one lesson are required.");
        return;
      }

      const payload = {
        name: checkout.name,
        phone: checkout.phone,
        items: cart.value.map(c => ({ id: c._id, qty: c.qty }))
      };

      // ✅ Call backend – no more local simulation
      postOrder(payload)
        .then(() => {
          // After successful order, update spaces with PUT
          const puts = cart.value.map(item => {
            const lesson = lessons.value.find(l => l._id === item._id);
            const newSpace = lesson ? lesson.space : 0;
            return putLesson(item._id, { space: newSpace }).catch(() => null);
          });
          return Promise.all(puts);
        })
        .then(() => {
          alert("Order submitted via backend.");
          cart.value = [];
          checkout.name = "";
          checkout.phone = "";
        })
        .catch((err) => {
          console.error("Order failed:", err);
          alert("Order could not be processed by the server. Please try again.");
          // ⚠️ IMPORTANT: we do NOT clear the cart here
        });
    }


    onMounted(() => {
      getLessons()
        .then(data => {
          lessons.value = data;
        })
        .catch(() => {
          // Fallback sample lessons if backend not configured
          lessons.value = [
            { _id: "1", subject: "Math", location: "Hendon", price: 100, space: 5 },
            { _id: "2", subject: "Science", location: "Colindale", price: 80, space: 5 },
            { _id: "3", subject: "English", location: "Brent Cross", price: 90, space: 5 },
            { _id: "4", subject: "History", location: "Golders Green", price: 95, space: 5 },
            { _id: "5", subject: "Art", location: "Hendon", price: 60, space: 5 },
            { _id: "6", subject: "Drama", location: "Colindale", price: 70, space: 5 },
            { _id: "7", subject: "Music", location: "Brent Cross", price: 85, space: 5 },
            { _id: "8", subject: "Coding", location: "Golders Green", price: 120, space: 5 },
            { _id: "9", subject: "Spanish", location: "Hendon", price: 75, space: 5 },
            { _id: "10", subject: "Chess", location: "Colindale", price: 50, space: 5 }
          ];
        });
    });

    return {
      page,
      lessons,
      cart,
      search,
      sortAttr,
      sortOrder,
      checkout,
      errors,
      displayedLessons,
      disableCheckout,
      totalPrice,
      addToCart,
      removeFromCart,
      submitOrder,
      updateName,
      updatePhone
    };
  },

  template: `
    <div class="container">
      <header class="d-flex justify-content-between align-items-center mb-3">
        <h1 class="h4">After School Classes Shop</h1>
        <button
          class="btn btn-outline-primary"
          :disabled="cart.length === 0 && page === 'lessons'"
          @click="page = page === 'lessons' ? 'cart' : 'lessons'"
        >
          <i class="fa fa-shopping-cart"></i>
          <span v-if="page === 'lessons'">Cart ({{ cart.length }})</span>
          <span v-else>Back to Lessons</span>
        </button>
      </header>

      <LessonsPage
        v-if="page === 'lessons'"
        :lessons="displayedLessons"
        :search="search"
        :sortAttr="sortAttr"
        :sortOrder="sortOrder"
        @update:search="val => search = val"
        @update:sortAttr="val => sortAttr = val"
        @update:sortOrder="val => sortOrder = val"
        @add="addToCart"
      />

      <CartPage
        v-else
        :cart="cart"
        :checkout="checkout"
        :errors="errors"
        :disableCheckout="disableCheckout"
        :totalPrice="totalPrice"
        @remove="removeFromCart"
        @back="page = 'lessons'"
        @submit="submitOrder"
        @update-name="updateName"
        @update-phone="updatePhone"
      />
    </div>
  `
}).mount("#app");
