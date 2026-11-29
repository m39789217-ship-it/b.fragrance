
function showToast(message, isError = false) {
    var toast = document.createElement("div");
    toast.style.position = "fixed";
    toast.style.bottom = "20px";
    toast.style.left = "50%";
    toast.style.transform = "translateX(-50%)";
    toast.style.backgroundColor = isError ? "#ff4d4d" : "#333";
    toast.style.color = "#fff";
    toast.style.padding = "12px 24px";
    toast.style.borderRadius = "8px";
    toast.style.zIndex = "9999";
    toast.style.fontSize = "14px";
    toast.style.fontFamily = "Arial, sans-serif";
    toast.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
    toast.style.transition = "opacity 0.3s";
    
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(function() {
        toast.style.opacity = "0";
        setTimeout(function() { toast.remove(); }, 300);
    }, 3000);
}var script = document.createElement("script");

script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";

script.onload = async function () {


var SUPABASE_URL = "https://mvcchiaiuekvonnxhyoq.supabase.co";

var SUPABASE_KEY =
    "sb_publishable_XtDakxZnyIsL1sKZ13P26g_qdPK20EZ";

var supabaseClient = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


/* LOAD PRODUCTS */

var productsResult = await supabaseClient
    .from("products")
    .select("*")
    .eq("is_active", true);


if (productsResult.error) {

    alert(
        "Products ERROR: " +
        productsResult.error.message
    );

    return;
}


/* LOAD PRODUCT IMAGES */

var imagesResult = await supabaseClient
    .from("product_images")
    .select("*")
    .order("display_order", {
        ascending: true
    });


if (imagesResult.error) {

    alert(
        "Images ERROR: " +
        imagesResult.error.message
    );

    return;
}


/* LOAD PRODUCT VARIANTS */

var variantsResult = await supabaseClient
    .from("product_variants")
    .select("*")
    .eq("is_active", true);

if (variantsResult.error) {

    alert(
        "Variants ERROR: " +
        variantsResult.error.message
    );

    return;
}

var variants = variantsResult.data;



var products = productsResult.data;
var images = imagesResult.data;


/* PRODUCT AREA */

var productGrid =
    document.getElementById("product-grid");

productGrid.innerHTML = "";


/* LOAD CART */

var cart =
    JSON.parse(
        localStorage.getItem("bFragranceCart")
    ) || [];


updateCartCount();


/* CREATE PRODUCT CARDS */

products.forEach(function (product) {


    /* FIND PRIMARY IMAGE */

    var productImage = images.find(function (image) {

        return (
            image.product_id === product.id &&
            image.is_primary === true
        );

    });


    /* FALLBACK IMAGE */

    if (!productImage) {

        productImage = images.find(function (image) {

            return image.product_id === product.id;

        });

    }


    /* PRICE */

    var regularPrice =
        Number(product.price || 0);

    var salePrice =
        Number(product.sale_price || 0);


    var finalPrice =
        salePrice > 0 &&
        salePrice < regularPrice
            ? salePrice
            : regularPrice;


    var priceHTML = "";


    if (
        salePrice > 0 &&
        salePrice < regularPrice
    ) {

        priceHTML =
            '<div class="product-price">' +
                '<span class="old-price">' +
                    'Rs. ' +
                    regularPrice.toLocaleString() +
                '</span>' +

                '<span class="sale-price">' +
                    'Rs. ' +
                    salePrice.toLocaleString() +
                '</span>' +
            '</div>';

    } else {

        priceHTML =
            '<div class="product-price">' +
                '<span class="sale-price">' +
                    'Rs. ' +
                    regularPrice.toLocaleString() +
                '</span>' +
            '</div>';

    }


    /* IMAGE */

    var imageHTML = "";

    if (productImage) {

        imageHTML =
            '<div class="product-image-wrap">' +

                '<img ' +
                    'src="' +
                    productImage.image_url +
                    '" ' +
                    'alt="' +
                    product.name +
                    '" ' +
                    'class="product-image">' +

            '</div>';

    } else {

        imageHTML =
            '<div class="product-image-wrap">' +
                '<div class="no-image">' +
                    'No Image' +
                '</div>' +
            '</div>';

    }


    /* NOTES */

    var notesHTML = "";

    if (product.notes) {

        notesHTML =
            '<p class="product-notes">' +
                product.notes +
            '</p>';

    }


    /* PRODUCT CARD */

    var productBox =
        document.createElement("article");

    productBox.className =
        "product-card";


    productBox.innerHTML =

        imageHTML +

        '<div class="product-info">' +

            '<h3 class="product-name">' +
                product.name +
            '</h3>' +

            notesHTML +

            priceHTML +

            '<button ' +
                'class="add-to-bag" ' +
                'data-product-id="' +
                    product.id +
                '" ' +
            '>' +
                'Add to Bag' +
            '</button>' +

        '</div>';


    productGrid.appendChild(productBox);


    /* ADD TO BAG BUTTON */

    var addButton =
        productBox.querySelector(".add-to-bag");


    addButton.addEventListener(
        "click",
        function () {

            addToCart(product);

        }
		
    );

/* PRODUCT DETAIL CLICK */


productBox.querySelector(".product-image-wrap")
.addEventListener(
"click",

function () {


        openProductDetail(product);

    }
);



});
/* CART ITEMS */

function renderCart() {

    var cartItemsBox =
        document.getElementById("cart-items");

    var cartSubtotalBox =
        document.getElementById("cart-subtotal");

    var cartTotalBox =
        document.getElementById("cart-total");

     cart =
        JSON.parse(
            localStorage.getItem("bFragranceCart")
        ) || [];

    if (cart.length === 0) {

        cartItemsBox.innerHTML =
            '<p class="cart-empty">Your bag is empty.</p>';

        cartSubtotalBox.textContent =
            "Rs. 0";

        cartTotalBox.textContent =
            "Rs. 0";

        updateCartCount();

        return;
    }

    var subtotal = 0;

    cartItemsBox.innerHTML = "";

    cart.forEach(
        function (cartItem) {
			var cartProductImage =
    images.find(
        function (image) {
            return (
                image.product_id === cartItem.id &&
                image.is_primary === true
            );
        }
    );


if (!cartProductImage) {

    cartProductImage =
        images.find(
            function (image) {
                return image.product_id === cartItem.id;
            }
        );

}


var cartImageHTML = "";

if (cartProductImage) {

    cartImageHTML =
        "<img " +
            "src=\"" +
            cartProductImage.image_url +
            "\" " +
            "alt=\"" +
            cartItem.name +
            "\" " +
            "class=\"cart-item-image\">";

}

            var itemTotal =
                Number(cartItem.price) *
                Number(cartItem.quantity);

            subtotal += itemTotal;

            var itemBox =
                document.createElement("div");

            itemBox.className =
                "cart-item";

            itemBox.innerHTML =
			      cartImageHTML +

                '<h3 class="cart-item-name">' +
                    cartItem.name +
                '</h3>' +

                '<div class="cart-item-price">' +
                    "Rs. " +
                    Number(
                        cartItem.price
                    ).toLocaleString() +
                    " each" +
                '</div>' +

                '<div class="cart-item-controls">' +

                    '<div class="cart-quantity-controls">' +

                        '<button ' +
                            'type="button" ' +
                            'class="cart-minus" ' +
                            'data-id="' +
                                cartItem.id +
                            '">' +
                            "−" +
                        '</button>' +

                        '<span class="cart-quantity-number">' +
                            cartItem.quantity +
                        '</span>' +

                        '<button ' +
                            'type="button" ' +
                            'class="cart-plus" ' +
                            'data-id="' +
                                cartItem.id +
                            '">' +
                            "+" +
                        '</button>' +

                    '</div>' +

                    '<button ' +
                        'type="button" ' +
                        'class="cart-remove" ' +
                        'data-id="' +
                            cartItem.id +
                        '">' +
                        "Remove" +
                    '</button>' +

                '</div>' +

                '<div class="cart-item-total">' +
                    "Rs. " +
                    itemTotal.toLocaleString() +
                '</div>';

            cartItemsBox.appendChild(
                itemBox
            );

        }
    );

    var delivery = 300;

    var total =
        subtotal + delivery;

    cartSubtotalBox.textContent =
        "Rs. " +
        subtotal.toLocaleString();

    cartTotalBox.textContent =
        "Rs. " +
        total.toLocaleString();

    updateCartCount();
}
/* CART BUTTONS */

document.getElementById("cart-items").addEventListener(
    "click",
    function (event) {

        var button = event.target;

        var productId =
            button.getAttribute("data-id");

        if (!productId) {
            return;
        }

         cart =
            JSON.parse(
                localStorage.getItem("bFragranceCart")
            ) || [];

        var cartItem =
            cart.find(
                function (item) {
                    return item.id === productId;
                }
            );

        if (!cartItem) {
            return;
        }

         if (
    button.classList.contains("cart-plus")
) {

    var variant =
        variants.find(
            function (v) {
                return v.id === cartItem.variant_id;
            }
        );

    if (!variant) {
        alert("Product variant not found.");
        return;
    }

    var availableStock =
        Number(variant.stock_quantity || 0);

    if (
        Number(cartItem.quantity) <
        availableStock
    ) {

        cartItem.quantity =
            Number(cartItem.quantity) + 1;

    } else {

        showToast("Maximum available stock reached.");
    }
}

        if (
            button.classList.contains("cart-minus")
        ) {

            if (
                Number(cartItem.quantity) > 1
            ) {

                cartItem.quantity =
                    Number(cartItem.quantity) - 1;
            }
        }

        if (
            button.classList.contains("cart-remove")
        ) {

            cart =
                cart.filter(
                    function (item) {
                        return item.id !== productId;
                    }
                );
        }

        localStorage.setItem(
            "bFragranceCart",
            JSON.stringify(cart)
        );

       updateCartImmediately();
	   renderCart();
    }
);
function updateCartImmediately() {

    localStorage.setItem(
        "bFragranceCart",
        JSON.stringify(cart)
    );

    renderCart();

    updateCartCount();

}




/* ADD PRODUCT TO CART */


/* ADD PRODUCT TO CART */

function addToCart(product) {

    var productVariant =
        variants.find(function (v) {

            return v.product_id === product.id;

        });


    if (!productVariant) {

        alert("Product variant not found.");

        return;

    }


    var stock =
        Number(productVariant.stock_quantity || 0);


    if (stock <= 0) {

        showToast("This product is out of stock .", true);

        return;

    }


    var regularPrice =
        Number(productVariant.price || 0);

    var salePrice =
        Number(productVariant.sale_price || 0);


    var finalPrice =
        salePrice > 0 && salePrice < regularPrice
            ? salePrice
            : regularPrice;


    var existingItem =
        cart.find(function (item) {

            return item.id === product.id;

        });


    if (existingItem) {

        existingItem.variant_id =
            productVariant.id;

        if (Number(existingItem.quantity) < stock) {

            existingItem.quantity =
                Number(existingItem.quantity) + 1;

        } else {

            showToast("Maximum available stock reached.", true);

            return;

        }

    } else {

        cart.push({

            id: product.id,

            variant_id: productVariant.id,

            name: product.name,

            price: finalPrice,

            quantity: 1

        });

    }


    localStorage.setItem(
        "bFragranceCart",
        JSON.stringify(cart)
    );


    updateCartCount();

    

}


/* CART COUNT */

function updateCartCount() {

    var count = 0;

    cart.forEach(function (item) {

        count += item.quantity;

    });


    var cartCount =
        document.getElementById(
            "cart-count"
        );

    if (cartCount) {

        cartCount.textContent = count;

    }

}
/* CART OPEN AND CLOSE */

var cartDrawer = document.getElementById("cart-drawer");
/* CHECKOUT OPEN AND CLOSE */

var checkoutButton =
document.getElementById("checkout-button");

var checkoutForm =
document.getElementById("checkout-form");

checkoutForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();

        if (cart.length === 0) {

            alert("Your bag is empty.");

            return;

        }


        var customerName =
            document.getElementById("customer-name").value.trim();

        var customerPhone =
            document.getElementById("customer-phone").value.trim();

        var customerEmail =
            document.getElementById("customer-email").value.trim();

        var customerCountry =
            document.getElementById("country").value;

        var customerCity =
            document.getElementById("city").value.trim();

        var customerPostalCode =
            document.getElementById("postal-code").value.trim();

        var customerAddress =
            document.getElementById("address").value.trim();


        var hasMissingVariant =
            cart.some(function (item) {

                return !item.variant_id;

            });


        if (hasMissingVariant) {

            alert("A product variant is missing. Please add the products again.");

            return;

        }


        var placeOrderButton =
            document.getElementById("place-order-button");

        placeOrderButton.disabled = true;

        placeOrderButton.textContent = "Processing...";


        try {

            var orderResult =
                await supabaseClient.rpc(
                    "place_order",
                    {

                        p_customer_name: customerName,

                        p_phone: customerPhone,

                        p_email: customerEmail,

                        p_address: customerAddress,

                        p_city: customerCity,

                        p_country: customerCountry,

                        p_postal_code: customerPostalCode,

                        p_items: cart.map(function (item) {

                            return {

                                variant_id: item.variant_id,

                                quantity: Number(item.quantity)

                            };

                        })

                    }
                );


            if (orderResult.error) {

                showToast("Error: " + orderResult.error.message, true);

                return;

            }


            var orderId = orderResult.data;
			            // Cart clear hone se pehle items ki copy bana lein
            var emailItems = cart.map(function (item) {
                return {
                    name: item.name,
                    quantity: Number(item.quantity),
                    price: Number(item.price)
                };
            });

            // Subtotal calculate karein (email ke liye)
            var emailSubtotal = 0;
            cart.forEach(function(item) {
                emailSubtotal += Number(item.price) * Number(item.quantity);
            });
            var emailGrandTotal = emailSubtotal + 300; // 300 delivery charge

 


            cart = [];

            localStorage.setItem(
                "bFragranceCart",
                JSON.stringify(cart)
            );

            updateCartImmediately();

            checkoutForm.reset();

            checkoutForm.classList.remove("active");
			var refreshedVariants = await supabaseClient
    .from("product_variants")
    .select("*")
    .eq("is_active", true);

if (!refreshedVariants.error) {
    variants = refreshedVariants.data;
}

var refreshedProducts = await supabaseClient
    .from("products")
    .select("*")
    .eq("is_active", true);

if (!refreshedProducts.error) {
    products = refreshedProducts.data;
}


            showToast("Your Order has been Placed Sucessfully.Thanks For Choosing B.FRAGRANCE  Order ID: " + orderId)


        } catch (error) {

            alert(
                "Something went wrong: " +
                error.message
            );

        } finally {

            placeOrderButton.disabled = false;

            placeOrderButton.textContent = "Place Order";

        }

    }
);


var checkoutClose =
document.getElementById("checkout-close");

var checkoutOverlay =
checkoutForm.querySelector(".checkout-overlay");

/* PHONE VALIDATION */

var phoneInput =
    document.getElementById("customer-phone");

var phoneError =
    document.getElementById("phone-error");


phoneInput.addEventListener(
    "input",
    function () {

        var phone =
            phoneInput.value;

        if (/^\d{11}$/.test(phone)) {

            phoneError.textContent = "";

            phoneInput.setCustomValidity("");

        } else {

            phoneError.textContent =
                "Enter valid number";

            phoneInput.setCustomValidity(
                "Enter valid number"
            );

        }

    }
);


phoneInput.addEventListener(
    "invalid",
    function (event) {

        event.preventDefault();

        phoneError.textContent =
            "Enter valid number";

    }
);

checkoutButton.addEventListener(
    "click",
    function () {

        if (cart.length === 0) {

            alert("Your bag is empty.");

            return;

        }


        var checkoutItems =
            document.getElementById(
                "checkout-items"
            );


        checkoutItems.innerHTML = "";


        var checkoutSubtotal = 0;


        cart.forEach(
            function (item) {
				

                var itemTotal =
                    Number(item.price) *
                    Number(item.quantity);


                checkoutSubtotal +=
                    itemTotal;


                var checkoutItem =
                    document.createElement("div");


                checkoutItem.className =
                    "checkout-item";


                checkoutItem.innerHTML =

                    "<div class=\"checkout-item-info\">" +

                        "<div class=\"checkout-item-name\">" +
                            item.name +
                        "</div>" +

                        "<div class=\"checkout-item-quantity\">" +
                            "Quantity: " +
                            item.quantity +
                        "</div>" +

                    "</div>" +

                    "<div class=\"checkout-item-price\">" +
                        "Rs. " +
                        itemTotal.toLocaleString() +
                    "</div>";


                checkoutItems.appendChild(
                    checkoutItem
                );

            }
        );


        var checkoutTotal =
            checkoutSubtotal + 300;


        document.getElementById(
            "checkout-subtotal"
        ).textContent =
            "Rs. " +
            checkoutSubtotal.toLocaleString();


        document.getElementById(
            "checkout-total"
        ).textContent =
            "Rs. " +
            checkoutTotal.toLocaleString();


        checkoutForm.classList.add("active");

        cartDrawer.classList.remove("active");

    }
);

checkoutClose.addEventListener(
"click",
function () {

checkoutForm.classList.remove("active");

}
);

checkoutOverlay.addEventListener(
"click",
function () {

checkoutForm.classList.remove("active");

}
);
var cartLink = document.querySelector(".cart-link");
var cartClose = document.getElementById("cart-close");
var cartOverlay = document.querySelector(".cart-overlay");


cartLink.addEventListener(
    "click",
    function (event) {

        event.preventDefault();
		renderCart();

        cartDrawer.classList.add("active");

    }

);


cartClose.addEventListener(
    "click",
    function () {

        cartDrawer.classList.remove("active");

    }
);


cartOverlay.addEventListener(
    "click",
    function () {

        cartDrawer.classList.remove("active");

    }
);
function openProductDetail(product) {
  var oldPopup =
      document.getElementById("product-detail-popup");

  if (oldPopup) {

      oldPopup.remove();

  }



  var productVariant =
      variants.find(function (v) {

          return v.product_id === product.id;

      });


  if (!productVariant) {

      

      return;

  }


  var regularPrice =
      Number(productVariant.price || 0);

  var salePrice =
      Number(productVariant.sale_price || 0);

  var hasSale =
      salePrice > 0 &&
      salePrice < regularPrice;

  var finalPrice =
      hasSale
          ? salePrice
          : regularPrice;


  var stock =
      Number(productVariant.stock_quantity || 0);



  var productImage =
      images.find(function (image) {

          return (
              image.product_id === product.id &&
              image.is_primary === true
          );

      });


  if (!productImage) {

      productImage =
          images.find(function (image) {

              return (
                  image.product_id === product.id
              );

          });

  }


  var popup =
      document.createElement("div");

  popup.id =
      "product-detail-popup";

  popup.className =
      "product-detail-popup";


  var imageHTML = "";

  if (productImage) {

      imageHTML =
          "<img " +
              "src=\"" +
              productImage.image_url +
              "\" " +
              "alt=\"" +
              product.name +
              "\" " +
              "class=\"detail-image\">";

  } else {

      imageHTML =
          "<div class=\"detail-no-image\">" +
              "No Image" +
          "</div>";

  }


  var priceHTML = "";

  if (hasSale) {

      priceHTML =
          "<div class=\"detail-price\">" +

              "<span class=\"detail-old-price\">" +
                  "Rs. " +
                  regularPrice.toLocaleString() +
              "</span>" +

              "<span class=\"detail-sale-price\">" +
                  "Rs. " +
                  salePrice.toLocaleString() +
              "</span>" +

          "</div>";

  } else {

      priceHTML =
          "<div class=\"detail-price\">" +

              "<span class=\"detail-sale-price\">" +
                  "Rs. " +
                  regularPrice.toLocaleString() +
              "</span>" +

          "</div>";

  }


  var stockHTML = "";

  if (stock > 0) {

      stockHTML =
          "<p class=\"detail-stock in-stock\">" +
              "In Stock (" +
              stock +
              ")" +
          "</p>";

  } else {

      stockHTML =
          "<p class=\"detail-stock out-stock\">" +
              "Out of Stock" +
          "</p>";

  }


  var notesHTML = "";

  if (product.notes) {

      notesHTML =
          "<div class=\"detail-notes\">" +

              "<h4>Notes</h4>" +

              "<p>" +
                  product.notes +
              "</p>" +

          "</div>";

  }


  var descriptionHTML = "";

  if (product.description) {

      descriptionHTML =
          "<div class=\"detail-description\">" +

              "<h4>Description</h4>" +

              "<p>" +
                  product.description +
              "</p>" +

          "</div>";

  }


  popup.innerHTML =

      "<div class=\"detail-overlay\"></div>" +

      "<div class=\"detail-modal\">" +

          "<button class=\"detail-close\" type=\"button\">" +
              "&times;" +
          "</button>" +

          "<div class=\"detail-content\">" +

              "<div class=\"detail-image-area\">" +
                  imageHTML +
              "</div>" +

              "<div class=\"detail-info\">" +

                  "<p class=\"eyebrow\">" +
                      "B. FRAGRANCE" +
                  "</p>" +

                  "<h2 class=\"detail-name\">" +
                      product.name +
                  "</h2>" +

                  notesHTML +

                  descriptionHTML +

                  priceHTML +

                  stockHTML +

                  "<div class=\"quantity-area\">" +

                      "<span class=\"quantity-label\">" +
                          "Quantity" +
                      "</span>" +

                      "<div class=\"quantity-controls\">" +

                          "<button class=\"quantity-minus\" type=\"button\">" +
                              "−" +
                          "</button>" +

                          "<span class=\"quantity-number\">" +
                              "1" +
                          "</span>" +

                          "<button class=\"quantity-plus\" type=\"button\">" +
                              "+" +
                          "</button>" +

                      "</div>" +

                  "</div>" +

                  "<button class=\"detail-add-button\" type=\"button\">" +
                      "Add to Bag" +
                  "</button>" +

              "</div>" +

          "</div>" +

      "</div>";


  document.body.appendChild(popup);


  var closeButton =
      popup.querySelector(".detail-close");

  var overlay =
      popup.querySelector(".detail-overlay");

  var minusButton =
      popup.querySelector(".quantity-minus");

  var plusButton =
      popup.querySelector(".quantity-plus");

  var quantityNumber =
      popup.querySelector(".quantity-number");

  var detailAddButton =
      popup.querySelector(".detail-add-button");


  var quantity = 1;


  if (stock <= 0) {

      minusButton.disabled = true;

      plusButton.disabled = true;

      detailAddButton.disabled = true;

      detailAddButton.textContent =
          "Out of Stock";

  }


  minusButton.addEventListener(
      "click",
      function () {

          if (quantity > 1) {

              quantity--;

              quantityNumber.textContent =
                  quantity;

          }

      }
  );


  plusButton.addEventListener(
      "click",
      function () {

          if (quantity < stock) {

              quantity++;

              quantityNumber.textContent =
                  quantity;

          }

      }
  );


  function closePopup() {

      popup.remove();

  }


  closeButton.addEventListener(
      "click",
      closePopup
  );


  overlay.addEventListener(
      "click",
      closePopup
  );



detailAddButton.addEventListener(
    "click",
    function () {

        var existingItem =
            cart.find(function (item) {

                return item.id === product.id;

            });


        var currentQuantity =
            existingItem
                ? Number(existingItem.quantity)
                : 0;


        if (currentQuantity + quantity > stock) {

            showToast("Maximum available stock reached.");

            return;

        }


        if (existingItem) {

            existingItem.quantity =
                currentQuantity + quantity;

            existingItem.variant_id =
                productVariant.id;

            existingItem.price =
                finalPrice;

        } else {

            cart.push({

                id: product.id,

                variant_id: productVariant.id,

                name: product.name,

                price: finalPrice,

                quantity: quantity

            });

        }


        localStorage.setItem(
            "bFragranceCart",
            JSON.stringify(cart)
        );


        updateCartCount();

        closePopup();


        

    }
);


}};

script.onerror = function () {


alert(
    "Supabase library FAILED"
);


};

document.head.appendChild(script);
