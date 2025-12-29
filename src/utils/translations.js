const translations = {
  en: {
    // General
    general: {
      success: "Success",
      error: "Error",
      loading: "Loading...",
      confirm: "Confirm",
      cancel: "Cancel",
      retry: "Retry",
      close: "Close",
      save: "Save",
      edit: "Edit",
      delete: "Delete",
      yes: "Yes",
      no: "No"
    },

    // Customer Order Page
    customerOrder: {
      checkoutTitle: "Checkout",
      checkoutSubtitle: "Review your order & proceed",
      tableCapacity: "Capacity",
      people: "people",
      person: "person",
      customerNameLabel: "Your Name",
      customerNamePlaceholder: "Enter your name",
      customerNameRequired: "Customer name is required",
      orderItemsTitle: "Order Items",
      orderSummaryTitle: "Order Summary",
      subtotal: "Subtotal",
      serviceCharge: "Service Charge",
      included: "Included",
      total: "Total",
      paymentMethodTitle: "Payment Method",
      cash: "Cash",
      digital: "Digital",
      cashPaymentNote: "💵 Please make payment at the cashier after placing your order.",
      digitalPaymentNote: "💳 You'll be redirected to Midtrans payment page to complete the transaction.",
      processingPayment: "Processing Payment...",
      creatingOrder: "Creating Order...",
      placeOrderAndPayCashier: "Order & Pay at Cashier",
      payNow: "Pay Now",
      noItemsFound: "No Items Found",
      preparingMenu: "Preparing Menu",
      addToCart: "Add to Cart",
      addToCartTooltip: "Click to add to cart",
      customizableTooltip: "This item has customization options",
      outOfStock: "Out of Stock",
      sorryOutOfStock: "Sorry, this item is currently out of stock",
      errorInvalidMenuData: "Error: Invalid menu data",
      errorMenuIdMissing: "Error: Menu ID not found",
      yourOrder: "Your Order",
      cart: "Cart",
      cartTooltip: "Click to view cart",
      orderCancellationPolicy: "Order Cancellation Policy",
      cancelWithin5Minutes: "Orders can be cancelled within 5 minutes of placement. After 5 minutes or when preparation begins, cancellation is not allowed. Please contact staff for questions.",
      currencySymbol: "Rp",
      currencyFormat: "{amount}",
      taxIncluded: "Tax included",
      serviceFee: "Service fee included",
      prepareTime: "Estimated preparation time: {minutes} minutes",
      allCategories: "All Categories",
      allMenu: "All Menu",
      item: "item",
      items: "items",
      searchPlaceholder: "Search menu items...",
      noItemsFoundDesc: "We couldn't find any menu items matching your criteria. Try adjusting your search terms or selecting a different category.",
      resetFilter: "Reset Filter",
      emptyCartWarning: "Please add at least one item to the order",
      emptyCartTitle: "Empty Cart",
      invalidCartItems: "There are invalid items in the cart",
      itemsRequired: "Items cannot be empty. Please add items to cart.",
      invalidCartItemIds: "Some items are missing menuId or quantity."
    },

    // Admin Menu Form
    adminMenuForm: {
      headerEdit: "Edit Menu Item",
      headerAdd: "Add New Menu Item",
      headerSubtitleEdit: "Update the details below",
      headerSubtitleAdd: "Fill in the details below",
      nameLabel: "Menu Name",
      namePlaceholder: "e.g., Fried Rice Special",
      nameRequired: "Menu name is required",
      statusLabel: "Status",
      statusAvailable: "Available",
      statusOut: "Out of Stock",
      priceLabel: "Price (IDR)",
      pricePlaceholder: "15000",
      priceRequired: "Price is required",
      pricePositive: "Price must be positive",
      categoryLabel: "Category",
      categoryPlaceholder: "e.g., Main Course, Drinks, Dessert",
      descriptionLabel: "Description",
      descriptionPlaceholder: "Describe this menu item...",
      imageUploadLabel: "Image Upload",
      imageUploadHint: "Upload a new image (max size: 5MB)",
      imageLoaded: "Image Loaded",
      preview: "Preview:",
      cancel: "Cancel",
      submitAdd: "Add Menu",
      submitEdit: "Update Menu"
    },

    // Welcome & Headers
    welcome: {
      title: "Welcome to Table {tableName}",
      subtitle: "View our menu and place orders directly from your table. Your food will be prepared and served soon.",
      featuredMenu: "Featured Menu",
      featuredDescription: "Special dishes from our chef that are customer favorites",
      featuredBadge: "Featured"
    },

    // Order Success
    orderSuccess: {
      title: "Order Successful!",
      message: "Your order has been created successfully. Please wait at your table while we prepare your food."
    },

    // Cancellation Policy
    cancellationPolicy: {
      title: "Cancellation Policy",
      content: "Orders can be cancelled within 5 minutes of placement. After 5 minutes or when food preparation has started, cancellation is not allowed. Please contact our staff if you have any questions."
    },

    // Menu & Cart
    menu: {
      searchPlaceholder: "Search dishes, ingredients, or cuisine...",
      allMenu: "All Menu",
      heavyMeals: "Heavy Meals",
      snack: "Snack",
      available: "Available",
      outOfStock: "Out of Stock",
      addToCart: "Add to Cart",
      toCart: "to Cart"
    },

    // Location verification
    location: {
      restaurantName: "Kedai Matmoen",
      verification: "Location Verification",
      verifyingLocation: "Verifying your location",
      locationVerified: "Location verified successfully!",
      tooFarFromRestaurant: "You are too far from Kedai Matmoen",
      mustBeWithinMetres: "You must be within {distance} meters of the restaurant",
      pleaseMoveCloser: "Please move closer to the restaurant location",
      locationPermissionRequired: "Location permission required to use QR scanning",
      locationPermissionDenied: "Location permission denied. Please allow location access.",
      locationUnavailable: "Location unavailable. Please check your GPS connection.",
      locationTimeout: "Location request timeout. Please try again.",
      geolocationNotSupported: "Your browser doesn't support GPS. Please use an updated browser.",
      locationHelpTitle: "Location Help",
      locationHelpContent: "Please ensure GPS/Location Services is turned on, provide browser location permission, stay within 50 meters of Kedai Matmoen",
      allowLocationAccess: "Please allow location access to continue",
      configurationLoading: "Loading configuration...",
      retrievingLocation: "Retrieving your location...",
      validatingLocation: "Validating location...",
      verificationSuccess: "Location verified! ✅",
      verificationFailed: "Verification failed",
      currentDistance: "Current distance",
      maximumDistance: "Maximum distance",
      accuracy: "GPS accuracy",
      pleaseWait: "Please wait..."
    },

    // QR Scanner
    qr: {
      scanQRCode: "Scan QR Code",
      scanning: "Scanning...",
      pointingCamera: "Point your camera at the QR code",
      qrCodeDetected: "QR Code detected!",
      invalidQRCode: "Invalid QR code. Please scan a valid Kedai Matmoen QR code.",
      tableNotFound: "Table not found. Please contact staff for assistance.",
      sessionExpired: "Session expired. Please scan QR code again.",
      scanningFailed: "QR scanning failed. Please try again.",
      scanTableQR: "Scan QR Code Kedai Matmoen"
    },

    // Menu
    menu: {
      title: "Menu",
      categories: "Categories",
      allItems: "All Items",
      addToCart: "Add to Cart",
      addedToCart: "Added to cart!",
      addToCartBtn: "Add to Cart",
      outOfStock: "Out of Stock",
      customizeItem: "Customize Item",
      selectOptions: "Select Options",
      quantity: "Quantity",
      price: "Price",
      total: "Total",
      cartEmpty: "Your cart is empty",
      noItemsInCategory: "No items available in this category"
    },

    // Cart & Checkout
    cart: {
      title: "Shopping Cart",
      items: "Items",
      subtotal: "Subtotal",
      tax: "Tax",
      service: "Service Charge",
      grandTotal: "Grand Total",
      removeItem: "Remove Item",
      updateQuantity: "Update Quantity",
      proceedToCheckout: "Cart ({count}) - Checkout"
    },

    checkout: {
      title: "Cart ({count}) - Checkout",
      customerInfo: "Customer Information",
      name: "Full Name",
      phone: "Phone Number",
      email: "Email Address",
      paymentMethod: "Payment Method",
      cash: "Cash",
      digital: "Digital Payment",
      placeOrder: "Place Order",
      yourOrder: "Your Order",
      totalAmount: "Total Amount",
      orderNote: "Order Note",
      specialInstructions: "Special Instructions",
      table: "Table"
    },

    // Orders
    orders: {
      orderReceived: "Order Received!",
      orderNumber: "Order #{number}",
      status: "Status",
      estimatedTime: "Estimated Time",
      preparing: "Preparing",
      ready: "Ready",
      completed: "Completed",
      cancelled: "Cancelled",
      paid: "Paid",
      unpaid: "Unpaid",
      waiting: "Waiting",
      viewOrder: "View Order",
      trackOrder: "Track Order"
    },

    // Payment
    payment: {
      paymentSuccess: "Payment Successful!",
      paymentFailed: "Payment Failed",
      paymentPending: "Payment Pending",
      paymentRequired: "Payment Required",
      selectPaymentMethod: "Select Payment Method",
      securePayment: "Secure payment via Midtrans",
      paymentGateNote: "You will be redirected to secure payment page"
    },

    // Admin Panel
    admin: {
      dashboard: "Admin Dashboard",
      orderQueue: "Order Queue",
      orderHistory: "Order History",
      menuManagement: "Menu Management",
      tableManagement: "Table Management",
      userManagement: "User Management",
      analytics: "Analytics",
      settings: "Settings",
      logout: "Logout",
      orderStatistics: "Order Statistics",
      todaysOrder: "Today's Orders",
      pendingOrder: "Pending Orders",
      totalRevenue: "Total Revenue"
    },

    // Cancellation Policy
    cancellationPolicy: {
      title: "Cancellation Policy",
      content: "If you want to cancel your order after it has been placed, please go directly to the cashier."
    },

    // Error Messages
    error: {
      networkError: "Network error. Please check your connection.",
      serverError: "Server error. Please try again later.",
      validationError: "Validation error. Please check your input.",
      unauthorized: "Unauthorized access. Please login again.",
      forbidden: "Access denied. You don't have permission.",
      notFound: "Resource not found.",
      timeout: "Request timeout. Please try again.",
      unknown: "An unknown error occurred.",
      databaseError: "Database error. Please contact administrator."
    },

    // Success Messages
    success: {
      orderCreated: "Order created successfully!",
      cartUpdated: "Cart updated successfully!",
      settingsSaved: "Settings saved successfully!",
      operationsCompleted: "Operation completed successfully!",
      loginSuccess: "Login successful!",
      logoutSuccess: "Logged out successfully!",
      locationVerified: "Location verified! You can now place orders."
    }
  },

  id: {
    // General
    general: {
      success: "Berhasil",
      error: "Error",
      loading: "Memuat...",
      confirm: "Konfirmasi",
      cancel: "Batal",
      retry: "Coba Lagi",
      close: "Tutup",
      save: "Simpan",
      edit: "Edit",
      delete: "Hapus",
      yes: "Ya",
      no: "Tidak"
    },

    // Customer Order Page
    customerOrder: {
      checkoutTitle: "Checkout",
      checkoutSubtitle: "Tinjau pesanan Anda & lanjutkan",
      tableCapacity: "Kapasitas",
      people: "orang",
      person: "orang",
      customerNameLabel: "Nama Anda",
      customerNamePlaceholder: "Masukkan nama Anda",
      customerNameRequired: "Nama pelanggan wajib diisi",
      orderItemsTitle: "Item Pesanan",
      orderSummaryTitle: "Ringkasan Pesanan",
      subtotal: "Subtotal",
      serviceCharge: "Biaya Layanan",
      included: "Termasuk",
      total: "Total",
      paymentMethodTitle: "Metode Pembayaran",
      cash: "Tunai",
      digital: "Digital",
      cashPaymentNote: "💵 Silakan lakukan pembayaran tunai di kasir setelah pesanan dibuat.",
      digitalPaymentNote: "💳 Anda akan diarahkan ke halaman pembayaran Midtrans untuk menyelesaikan transaksi.",
      processingPayment: "Memproses Pembayaran...",
      creatingOrder: "Membuat Pesanan...",
      placeOrderAndPayCashier: "Pesan & Bayar di Kasir",
      payNow: "Bayar Sekarang",
      noItemsFound: "Tidak Ada Item Ditemukan",
      preparingMenu: "Menyiapkan Menu",
      addToCart: "Tambah ke Keranjang",
      addToCartTooltip: "Klik untuk menambah ke keranjang",
      customizableTooltip: "Item ini memiliki opsi kustomisasi",
      outOfStock: "Stok Habis",
      sorryOutOfStock: "Maaf, item ini sedang tidak tersedia",
      errorInvalidMenuData: "Error: Data menu tidak valid",
      errorMenuIdMissing: "Error: ID menu tidak ditemukan",
      yourOrder: "Pesanan Anda",
      cart: "Keranjang",
      cartTooltip: "Klik untuk melihat keranjang",
      orderCancellationPolicy: "Kebijakan Pembatalan Pesanan",
      cancelWithin5Minutes: "Pesanan dapat dibatalkan dalam 5 menit setelah pemesanan. Setelah 5 menit atau ketika proses pembuatan dimulai, pembatalan tidak diperbolehkan. Silakan hubungi staff jika ada pertanyaan.",
      currencySymbol: "Rp",
      currencyFormat: "{amount}",
      taxIncluded: "Pajak termasuk",
      serviceFee: "Biaya layanan termasuk",
      prepareTime: "Perkiraan waktu pembuatan: {minutes} menit",
      allCategories: "Semua Kategori",
      allMenu: "Semua Menu",
      item: "item",
      items: "item",
      searchPlaceholder: "Cari makanan...",
      noItemsFoundDesc: "Kami tidak dapat menemukan menu yang sesuai dengan kriteria Anda. Coba sesuaikan kata pencarian atau pilih kategori yang berbeda.",
      resetFilter: "Atur Ulang Filter",
      emptyCartWarning: "Silakan tambahkan minimal satu item ke pesanan",
      emptyCartTitle: "Keranjang Kosong",
      invalidCartItems: "Ada item yang tidak valid dalam keranjang",
      itemsRequired: "Items tidak boleh kosong. Silakan tambahkan item ke cart.",
      invalidCartItemIds: "Ada item yang tidak memiliki menuId atau quantity."
    },

    // Admin Menu Form
    adminMenuForm: {
      headerEdit: "Edit Menu",
      headerAdd: "Tambah Menu Baru",
      headerSubtitleEdit: "Perbarui detail di bawah ini",
      headerSubtitleAdd: "Isi detail di bawah ini",
      nameLabel: "Nama Menu",
      namePlaceholder: "misal: Nasi Goreng Spesial",
      nameRequired: "Nama menu wajib diisi",
      statusLabel: "Status",
      statusAvailable: "Tersedia",
      statusOut: "Stok Habis",
      priceLabel: "Harga (IDR)",
      pricePlaceholder: "15000",
      priceRequired: "Harga wajib diisi",
      pricePositive: "Harga harus bernilai positif",
      categoryLabel: "Kategori",
      categoryPlaceholder: "misal: Makanan, Minuman, Dessert",
      descriptionLabel: "Deskripsi",
      descriptionPlaceholder: "Deskripsikan menu ini...",
      imageUploadLabel: "Unggah Gambar",
      imageUploadHint: "Unggah gambar baru (maks 5MB)",
      imageLoaded: "Gambar Dimuat",
      preview: "Pratinjau:",
      cancel: "Batal",
      submitAdd: "Tambah Menu",
      submitEdit: "Perbarui Menu"
    },

    // Welcome & Headers
    welcome: {
      title: "Selamat Datang di Meja {tableName}",
      subtitle: "Lihat menu kami dan buat pesanan langsung dari meja Anda. Makanan Anda akan segera disiapkan dan disajikan.",
      featuredMenu: "Menu Unggulan",
      featuredDescription: "Pilihan hidangan spesial dari chef kami yang menjadi favorit pelanggan",
      featuredBadge: "Unggulan"
    },

    // Order Success
    orderSuccess: {
      title: "Pesanan Berhasil!",
      message: "Pesanan Anda telah berhasil dibuat. Mohon tunggu di meja Anda sementara kami menyiapkan makanan Anda."
    },

    // Cancellation Policy
    cancellationPolicy: {
      title: "Kebijakan Pembatalan",
      content: "Pesanan dapat dibatalkan dalam 5 menit setelah pemesanan. Setelah 5 menit atau ketika makanan sudah mulai diproses, pembatalan tidak diperbolehkan. Silakan hubungi staff kami jika ada pertanyaan."
    },

    // Menu & Cart
    menu: {
      searchPlaceholder: "Cari hidangan, bahan, atau masakan...",
      allMenu: "Semua Menu",
      heavyMeals: "Makanan Berat",
      snack: "Snack",
      available: "Tersedia",
      outOfStock: "Stok Habis",
      addToCart: "Tambah ke Keranjang",
      toCart: "ke Cart"
    },

    // Location verification
    location: {
      restaurantName: "Kedai Matmoen",
      verification: "Verifikasi Lokasi",
      verifyingLocation: "Memverifikasi lokasi Anda",
      locationVerified: "Lokasi berhasil diverifikasi!",
      tooFarFromRestaurant: "Anda terlalu jauh dari Kedai Matmoen",
      mustBeWithinMetres: "Anda harus berada dalam radius {distance} meter dari restoran",
      pleaseMoveCloser: "Silakan mendekat ke lokasi restoran",
      locationPermissionRequired: "Izin lokasi diperlukan untuk menggunakan pemindaian QR",
      locationPermissionDenied: "Izin lokasi ditolak. Silakan izinkan akses lokasi.",
      locationUnavailable: "Lokasi tidak tersedia. Silakan periksa koneksi GPS Anda.",
      locationTimeout: "Timeout permintaan lokasi. Silakan coba lagi.",
      geolocationNotSupported: "Browser Anda tidak mendukung GPS. Silakan gunakan browser terbaru.",
      locationHelpTitle: "Bantuan Lokasi",
      locationHelpContent: "Pastikan GPS/Location Services aktif, berikan izin lokasi browser, serta berada dalam 50 meter dari Kedai Matmoen",
      allowLocationAccess: "Silakan izinkan akses lokasi untuk melanjutkan",
      configurationLoading: "Memuat konfigurasi...",
      retrievingLocation: "Mengambil lokasi anda...",
      validatingLocation: "Memverifikasi lokasi...",
      verificationSuccess: "Lokasi terverifikasi! ✅",
      verificationFailed: "Verifikasi gagal",
      currentDistance: "Jarak saat ini",
      maximumDistance: "Jarak maksimal",
      accuracy: "Akurasi GPS",
      pleaseWait: "Mohon tunggu..."
    },

    // QR Scanner
    qr: {
      scanQRCode: "Scan QR Code",
      scanning: "Memindai...",
      pointingCamera: "Arahkan kamera ke QR code",
      qrCodeDetected: "QR Code terdeteksi!",
      invalidQRCode: "QR code tidak valid. Silakan scan QR code Kedai Matmoen yang valid.",
      tableNotFound: "Meja tidak ditemukan. Silakan hubungi staff untuk bantuan.",
      sessionExpired: "Sesi telah berakhir. Silakan scan QR code lagi.",
      scanningFailed: "Pemindaian QR gagal. Silakan coba lagi.",
      scanTableQR: "Scan QR Code Kedai Matmoen"
    },

    // Menu
    menu: {
      title: "Menu",
      categories: "Kategori",
      allItems: "Semua Menu",
      addToCart: "Tambah ke Keranjang",
      addedToCart: "Ditambahkan ke keranjang!",
      addToCartBtn: "Tambah ke Keranjang",
      outOfStock: "Habis",
      customizeItem: "Kustomisasi Item",
      selectOptions: "Pilih Opsi",
      quantity: "Jumlah",
      price: "Harga",
      total: "Total",
      cartEmpty: "Keranjang Anda kosong",
      noItemsInCategory: "Tidak ada item tersedia dalam kategori ini"
    },

    // Cart & Checkout
    cart: {
      title: "Keranjang Belanja",
      items: "Total",
      subtotal: "Subtotal",
      tax: "Pajak",
      service: "Biaya Layanan",
      grandTotal: "Total Keseluruhan",
      removeItem: "Hapus Item",
      updateQuantity: "Update Quantity",
      proceedToCheckout: "Keranjang ({count}) - Checkout"
    },

    checkout: {
      title: "Cart ({count}) - Checkout",
      customerInfo: "Informasi Pembeli",
      name: "Nama Lengkap",
      phone: "Nomor Telepon",
      email: "Alamat Email",
      paymentMethod: "Metode Pembayaran",
      cash: "Tunai",
      digital: "Pembayaran Digital",
      placeOrder: "Pesan Sekarang",
      yourOrder: "Pesanan Anda",
      totalAmount: "Total Pembayaran",
      orderNote: "Catatan Pesanan",
      specialInstructions: "Instruksi Khusus",
      table: "Meja"
    },

    // Orders
    orders: {
      orderReceived: "Pesanan Diterima!",
      orderNumber: "Pesanan #{number}",
      status: "Status",
      estimatedTime: "Perkiraan Waktu",
      preparing: "Sedang Disiapkan",
      ready: "Siap",
      completed: "Selesai",
      cancelled: "Dibatalkan",
      paid: "Sudah Dibayar",
      unpaid: "Belum Dibayar",
      waiting: "Menunggu",
      viewOrder: "Lihat Pesanan",
      trackOrder: "Lacak Pesanan"
    },

    // Payment
    payment: {
      paymentSuccess: "Pembayaran Berhasil!",
      paymentFailed: "Pembayaran Gagal",
      paymentPending: "Pembayaran Menunggu",
      paymentRequired: "Pembayaran Diperlukan",
      selectPaymentMethod: "Pilih Metode Pembayaran",
      securePayment: "Pembayaran aman via Midtrans",
      paymentGateNote: "Anda akan diarahkan ke halaman pembayaran yang aman"
    },

    // Admin Panel
    admin: {
      dashboard: "Dashboard Admin",
      orderQueue: "Antrian Pesanan",
      orderHistory: "Riwayat Pesanan",
      menuManagement: "Pengaturan Menu",
      tableManagement: "Pengaturan Meja",
      userManagement: "Pengaturan User",
      analytics: "Analitik",
      settings: "Pengaturan",
      logout: "Keluar",
      orderStatistics: "Statistik Pesanan",
      todaysOrder: "Pesanan Hari Ini",
      pendingOrder: "Pesanan Tertunda",
      totalRevenue: "Total Pendapatan"
    },

    // Cancellation Policy
    cancellationPolicy: {
      title: "Kebijakan Pembatalan",
      content: "Jika ingin membatalkan pesanan setelah pemesanan dilakukan, silakan langsung ke kasir."
    },

    // Error Messages
    error: {
      networkError: "Error jaringan. Silakan periksa koneksi Anda.",
      serverError: "Error server. Silakan coba lagi nanti.",
      validationError: "Error validasi. Silakan periksa input Anda.",
      unauthorized: "Akses tidak sah. Silakan login lagi.",
      forbidden: "Akses ditolak. Anda tidak memiliki izin.",
      notFound: "Sumber tidak ditemukan.",
      timeout: "Request timeout. Silakan coba lagi.",
      unknown: "Terjadi error yang tidak dikenal.",
      databaseError: "Error database. Silakan hubungi administrator."
    },

    // Success Messages
    success: {
      orderCreated: "Pesanan berhasil dibuat!",
      cartUpdated: "Keranjang berhasil diperbarui!",
      settingsSaved: "Pengaturan berhasil disimpan!",
      operationsCompleted: "Operasi berhasil diselesaikan!",
      loginSuccess: "Login berhasil!",
      logoutSuccess: "Berhasil logout!",
      locationVerified: "Lokasi terverifikasi! Anda sekarang dapat memesan."
    }
  }
};

export default translations;
