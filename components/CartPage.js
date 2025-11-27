// components/CartPage.js
// Shopping cart page with checkout form and validation
export default {
  props: {
    cart: Array,
    checkout: Object,
    errors: Object,
    disableCheckout: Boolean,
    totalPrice: Number
  },
  emits: ["remove", "back", "submit", "update-name", "update-phone"],
  template: `
    <div>
      <h3>Shopping Cart</h3>

      <div v-if="cart.length === 0" class="alert alert-info">
        Your cart is empty.
      </div>

      <ul v-else class="list-group mb-3">
        <li
          class="list-group-item d-flex justify-content-between align-items-center"
          v-for="item in cart"
          :key="item._id"
        >
          <div>
            <strong>{{ item.subject }}</strong>
            <small class="text-muted">({{ item.location }})</small>
            <div>Quantity: {{ item.qty }}</div>
          </div>
          <div>
            <button
              class="btn btn-danger btn-sm me-2"
              @click="$emit('remove', item)"
            >
              Remove
            </button>
            <span>£{{ (item.price * item.qty).toFixed(2) }}</span>
          </div>
        </li>
      </ul>

      <div v-if="cart.length > 0" class="card p-3">
        <h5>Checkout</h5>

        <form @submit.prevent="$emit('submit')">
          <div class="mb-2">
            <label class="form-label">Name</label>
            <input
              class="form-control"
              :value="checkout.name"
              @input="$emit('update-name', $event.target.value)"
            />
            <div class="text-danger small" v-if="errors.name">
              {{ errors.name }}
            </div>
          </div>

          <div class="mb-2">
            <label class="form-label">Phone</label>
            <input
              class="form-control"
              :value="checkout.phone"
              @input="$emit('update-phone', $event.target.value)"
            />
            <div class="text-danger small" v-if="errors.phone">
              {{ errors.phone }}
            </div>
          </div>

          <div class="d-flex justify-content-between align-items-center">
            <strong>Total: £{{ totalPrice.toFixed(2) }}</strong>
            <div>
              <button class="btn btn-success" :disabled="disableCheckout">
                Checkout
              </button>
              <button
                class="btn btn-outline-secondary ms-2"
                @click.prevent="$emit('back')"
              >
                Back
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  `
};
