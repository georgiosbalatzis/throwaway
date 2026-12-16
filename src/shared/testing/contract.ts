import type { ConceptId } from '../config/concepts'

export const TID = {
  /** Primary search input. Enter submits a search. */
  searchInput: 'search-input',
  /** Optional mobile search opener. */
  searchToggle: 'search-toggle',
  /** Suggestions container with listbox role. */
  searchSuggestions: 'search-suggestions',
  /** Suggestion with option role. */
  searchSuggestion: 'search-suggestion',
  /** Button that controls the mobile navigation. */
  mobileMenuToggle: 'mobile-menu-toggle',
  /** Mobile navigation container. */
  mobileMenu: 'mobile-menu',
  /** Button that selects Greek. */
  langEl: 'lang-el',
  /** Button that selects English. */
  langEn: 'lang-en',
  /** Link to the cart. */
  cartLink: 'cart-link',
  /** Cart quantity indicator with data-count. */
  cartCount: 'cart-count',
  /** Link to favorites. */
  wishlistLink: 'wishlist-link',
  /** Link to the account. */
  accountLink: 'account-link',
  /** Link to quick order. */
  quickOrderLink: 'quick-order-link',
  /** Button with data-mode set to incl or excl. */
  vatToggle: 'vat-toggle',
  /** Vehicle selector container. */
  vehicleSelector: 'vehicle-selector',
  /** Native select with make ID values. */
  vehicleMake: 'vehicle-make',
  /** Native select with model ID values. */
  vehicleModel: 'vehicle-model',
  /** Native select with engine ID values. */
  vehicleEngine: 'vehicle-engine',
  /** Apply the selected vehicle. */
  vehicleApply: 'vehicle-apply',
  /** Shows the selected vehicle. */
  vehicleCurrent: 'vehicle-current',
  /** Clears the selected vehicle. */
  vehicleClear: 'vehicle-clear',
  /** Product card with data-sku. */
  productCard: 'product-card',
  /** Link to the product detail page. */
  productCardLink: 'product-card-link',
  /** Optional quick add button. */
  productCardAdd: 'product-card-add',
  /** Result count element with data-count. */
  resultsCount: 'results-count',
  /** Opens the filter panel on mobile when collapsed. */
  filterToggle: 'filter-toggle',
  /** Filter controls container. */
  filterPanel: 'filter-panel',
  /** Native checkbox with data-facet and data-value. */
  filterOption: 'filter-option',
  /** Removes a filter and has data-facet and data-value. */
  activeFilter: 'active-filter',
  /** Resets all filters. */
  clearFilters: 'clear-filters',
  /** Native select with relevance, price-asc, price-desc and name. */
  sortSelect: 'sort-select',
  /** Opens the next page of results. */
  paginationNext: 'pagination-next',
  /** Empty listing or search feedback. */
  emptyResults: 'empty-results',
  /** Product detail heading. */
  pdpTitle: 'pdp-title',
  /** Displayed unit price with data-cents. */
  pdpPrice: 'pdp-price',
  /** Availability and lead time with data-status. */
  pdpStock: 'pdp-stock',
  /** Product detail image gallery. */
  pdpGallery: 'pdp-gallery',
  /** Button selecting a gallery image. */
  pdpGalleryThumb: 'pdp-gallery-thumb',
  /** Current gallery image. */
  pdpGalleryMain: 'pdp-gallery-main',
  /** Native number input for quantity. */
  pdpQtyInput: 'pdp-qty-input',
  /** Increases the product quantity. */
  pdpQtyInc: 'pdp-qty-inc',
  /** Decreases the product quantity. */
  pdpQtyDec: 'pdp-qty-dec',
  /** Add button disabled or replaced for out-of-stock products. */
  pdpAddToCart: 'pdp-add-to-cart',
  /** Optional notification action for unavailable items. */
  pdpNotify: 'pdp-notify',
  /** Favorites toggle button with aria-pressed. */
  pdpWishlist: 'pdp-wishlist',
  /** Product specifications section. */
  pdpSpecs: 'pdp-specs',
  /** Illustrative compatibility section. */
  pdpCompatibility: 'pdp-compatibility',
  /** Starts a product quote request. */
  pdpQuote: 'pdp-quote',
  /** Cart line with data-sku and data-cents for its displayed line total. */
  cartLine: 'cart-line',
  /** Native number input for cart line quantity. */
  cartLineQty: 'cart-line-qty',
  /** Increases the cart line quantity. */
  cartLineInc: 'cart-line-inc',
  /** Decreases the cart line quantity. */
  cartLineDec: 'cart-line-dec',
  /** Removes this cart line. */
  cartLineRemove: 'cart-line-remove',
  /** Subtotal with data-cents. */
  cartSubtotal: 'cart-subtotal',
  /** Payable total with data-cents. */
  cartTotal: 'cart-total',
  /** Empty cart feedback. */
  cartEmpty: 'cart-empty',
  /** Continues to checkout. */
  cartCheckout: 'cart-checkout',
  /** Native radio with the shipping method ID as its value. */
  shippingOption: 'shipping-option',
  /** Checkout form with native named contact inputs and a country select. */
  checkoutForm: 'checkout-form',
  /** Submits simulated checkout. */
  checkoutSubmit: 'checkout-submit',
  /** Validation summary. Link field errors via aria-describedby and aria-invalid. */
  checkoutErrorSummary: 'checkout-error-summary',
  /** Simulated order confirmation container. */
  orderConfirmation: 'order-confirmation',
  /** Displays the simulated order ID. */
  orderNumber: 'order-number',
  /** Enables demo professional mode. */
  proLogin: 'pro-login',
  /** Returns to guest mode. */
  proLogout: 'pro-logout',
  /** Displays the professional company name. */
  accountCompany: 'account-company',
  /** Lists account orders. */
  accountOrders: 'account-orders',
  /** Repeats a previous order and has data-order-id. */
  repeatOrder: 'repeat-order',
  /** Displays a saved purchasing list. */
  savedList: 'saved-list',
  /** Displays a sample invoice. */
  invoiceRow: 'invoice-row',
  /** Starts a quote request. */
  quoteRequest: 'quote-request',
  /** Simulated quote form. Use name="message" for the note and name="email" if an email is requested. */
  quoteForm: 'quote-form',
  /** Submits a simulated quote. */
  quoteSubmit: 'quote-submit',
  /** Confirms a simulated quote request. */
  quoteSuccess: 'quote-success',
  /** Native textarea accepting pasted codes and quantities. */
  quickOrderInput: 'quick-order-input',
  /** Parses pasted rows. */
  quickOrderParse: 'quick-order-parse',
  /** Resolved row with data-sku. */
  quickOrderLine: 'quick-order-line',
  /** Unknown-code, quantity or stock feedback. */
  quickOrderError: 'quick-order-error',
  /** Adds all resolved rows. */
  quickOrderAddAll: 'quick-order-add-all',
  /** Favorites list container. */
  favoritesList: 'favorites-list',
  /** Favorite entry with data-sku. */
  favoriteItem: 'favorite-item',
  /** Empty favorites feedback. */
  favoritesEmpty: 'favorites-empty',
  /** Simulated contact form with name="email" and name="message", and name="name" if a name is requested. */
  contactForm: 'contact-form',
  /** Submits simulated contact. */
  contactSubmit: 'contact-submit',
  /** Confirms simulated contact. */
  contactSuccess: 'contact-success',
} as const

export function conceptRoutes(id: ConceptId) {
  const root = `/${id}`
  const segment = encodeURIComponent
  return {
    home: `${root}/`,
    category: (slug: string) => `${root}/category/${segment(slug)}/`,
    search: (query = '') => `${root}/search/?${new URLSearchParams({ q: query })}`,
    product: (slug: string) => `${root}/product/${segment(slug)}/`,
    cart: `${root}/cart/`,
    checkout: `${root}/checkout/`,
    order: (orderId: string) => `${root}/order/?${new URLSearchParams({ id: orderId })}`,
    account: `${root}/account/`,
    quickOrder: `${root}/quick-order/`,
    favorites: `${root}/favorites/`,
    contact: `${root}/contact/`,
  }
}
