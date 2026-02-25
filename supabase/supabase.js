// backend/supabase.js

// Replace these with your Supabase project info
const SUPABASE_URL = "https://rkkicpvbzdbxvqwnyumq.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJra2ljcHZiemRieHZxd255dW1xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIwMTI3NTUsImV4cCI6MjA4NzU4ODc1NX0.fym2NgjZntdJ_308vlRgXW2Iid9zNdLuguOJQJCGGY0";

// Initialize Supabase client
const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Make sure supabase is already defined from backend/supabase.js

// Fetch all products
async function getProducts() {
    const { data, error } = await supabase
        .from("products")
        .select("*");
    if (error) console.error(error);
    else console.log("Products:", data);
}

// Add a sale
async function addSale(productId, customerId, quantity, soldBy) {
    // Get product info
    const { data: product, error: prodErr } = await supabase
        .from("products")
        .select("*")
        .eq("id", productId)
        .single();

    if (prodErr) return console.error(prodErr);

    const total = product.price * quantity;

    // Insert sale
    const { data, error } = await supabase
        .from("sales")
        .insert([{
            product_id: productId,
            customer_id: customerId,
            quantity,
            total,
            sold_by: soldBy
        }]);

    if (error) console.error(error);
    else console.log("Sale added:", data);

    // Update product stock
    const newQty = product.quantity - quantity;
    await supabase.from("products").update({ quantity: newQty }).eq("id", productId);

    // Log inventory change
    await supabase.from("inventory_log").insert([{
        product_id: productId,
        change: -quantity,
        reason: "Sale"
    }]);
}

// Example: run on page load
window.addEventListener("DOMContentLoaded", () => {
    getProducts();
});