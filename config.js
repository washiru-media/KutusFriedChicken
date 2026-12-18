// Public storefront configuration. Never put a Supabase service_role key here.
window.KUTUS_CONFIG = {
  restaurantName: "Kutus Fried Chicken & Chips",
  whatsappNumber: "254745710428",
  location: "Kutus, Kirinyaga County, Kenya",
  currency: "KSh",
  paymentMethod: "Cash on delivery / collection",
  deliveryAvailable: true,
  collectionAvailable: true,
  // Add your Supabase project URL and anon/public key to enable live menu + admin features.
  // These are safe to expose only when Row Level Security is enabled as documented in README.md.
  supabaseUrl: "https://ujwskwzdcunrjmnqitem.supabase.co/rest/v1/",
  supabaseAnonKey: "sb_publishable_ZJ9cWF4igp4_8b7aHBvlFQ_iGrKRfh6",
  // Optional: set the public Google Maps URL once the exact restaurant pin is known.
  mapsUrl: ""
};
