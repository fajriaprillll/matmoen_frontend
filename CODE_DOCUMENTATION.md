# Dokumentasi Code Inti Aplikasi Kedai Matmoen

## 1. Halaman Welcome dan Menu Unggulan

Bagian ini menampilkan pesan selamat datang kepada pelanggan beserta informasi meja yang digunakan, serta menampilkan menu unggulan yang direkomendasikan. Komponen ini menggunakan animasi untuk memberikan pengalaman visual yang menarik saat halaman pertama kali dimuat.

```tsx
{/* Welcome Section */}
<div className="relative px-6 py-8 bg-white/70 backdrop-blur-sm rounded-3xl border border-gray-100 shadow-lg">
  <motion.h1 className="text-4xl md:text-5xl font-bold mb-2">
    <motion.span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-orange-500">
      {t('welcome.title', { tableName: tableInfo?.name || 'Table' })}
    </motion.span>
  </motion.h1>
  <motion.div className="h-1.5 bg-gradient-to-r from-red-500 to-orange-400 mt-2 rounded-full w-32 md:w-48" />
  
  <motion.p className="text-gray-600 mt-4 max-w-xl text-lg">
    {t('welcome.subtitle')}
  </motion.p>
</div>

{/* Featured Menu Section */}
<motion.section className="py-12 px-4 mb-10">
  <motion.div className="text-center mb-8">
    <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">
      {t('welcome.featuredMenu')}
    </h2>
    <p className="text-gray-600 max-w-2xl mx-auto">
      {t('welcome.featuredDescription')}
    </p>
  </motion.div>

  <motion.div className="flex md:grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
    {menus.slice(0, 3).map((menu) => (
      <motion.div key={`featured-${menu.id}`} className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="h-48 overflow-hidden">
          <img 
            src={getMenuImageUrl(menu.name, menu.imageUrl)}
            alt={menu.name} 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="p-6">
          <div className="inline-block py-1 px-3 rounded-full bg-yellow-100 text-yellow-700 text-xs font-medium mb-2">
            {t('welcome.featuredBadge')}
          </div>
          <h3 className="font-bold text-lg text-gray-900 mb-2">{menu.name}</h3>
          <p className="text-gray-600 text-sm mb-4">{menu.description}</p>
          <span className="text-primary-600 font-bold">{formatCurrency(menu.price)}</span>
        </div>
      </motion.div>
    ))}
  </motion.div>
</motion.section>
```

---

## 2. Halaman Daftar Menu dengan Filter Kategori

Bagian ini menampilkan daftar menu lengkap yang dapat dipesan oleh pelanggan. Fitur filter kategori memungkinkan pelanggan untuk memfilter menu berdasarkan kategori makanan (semua menu, makanan berat, snack, minuman, dll). Setiap item menu ditampilkan dalam bentuk kartu yang menampilkan gambar, nama, harga, status ketersediaan, dan tombol untuk menambahkan ke keranjang.

```tsx
{/* Category Filters */}
<div className="mb-8 relative">
  <div className="overflow-x-auto pb-6">
    <div className="flex space-x-3 min-w-max">
      {/* All Category */}
      <button
        className={`px-5 py-3 rounded-xl flex items-center gap-2 ${
          selectedCategory === 'All'
            ? 'bg-primary-600 text-white shadow-lg'
            : 'bg-gray-100 text-gray-700'
        }`}
        onClick={() => setSelectedCategory('All')}
      >
        <FaUtensils className="text-xs" />
        <span className="whitespace-nowrap font-medium">{t('customerOrder.allMenu')}</span>
      </button>

      {/* Category Buttons */}
      {categories.map((category) => (
        <button
          key={category}
          className={`px-5 py-3 rounded-xl flex items-center gap-2 ${
            selectedCategory === category
              ? 'bg-primary-600 text-white shadow-lg'
              : 'bg-gray-100 text-gray-700'
          }`}
          onClick={() => setSelectedCategory(category)}
        >
          <span>{getCategoryIcon(category)}</span>
          <span className="whitespace-nowrap font-medium">{translateCategory(category)}</span>
        </button>
      ))}
    </div>
  </div>
</div>

{/* Menu Grid */}
<motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
  {filteredMenus.map((menu, index) => (
    <motion.div 
      key={menu.id}
      className={`bg-white rounded-xl shadow-md overflow-hidden border flex flex-col h-full ${
        menu.status === 'OUT_OF_STOCK' ? 'opacity-75' : ''
      }`}
    >
      {/* Menu Image */}
      <div className="aspect-[4/3] w-full overflow-hidden bg-gray-100 relative">
        {menu.status === 'OUT_OF_STOCK' && (
          <div className="absolute top-0 right-0 bg-red-500 text-white py-1 px-3 text-xs font-medium z-20">
            OUT OF STOCK
          </div>
        )}
        
        <motion.img
          src={getMenuImageUrl(menu.name, menu.imageUrl)}
          alt={menu.name}
          className={`w-full h-full object-cover ${
            menu.status === 'OUT_OF_STOCK' ? 'filter grayscale' : ''
          }`}
        />
        
        {/* Price Tag */}
        <motion.div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2.5 py-1.5 rounded-full text-sm font-bold text-red-600 shadow-lg">
          <span className="text-xs text-red-500 opacity-80">Rp</span>
          {formatCurrency(menu.price).replace('Rp', '')}
        </motion.div>
        
        {/* Category Badge */}
        <motion.div className="absolute top-2 left-2 bg-black/30 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-full">
          {menu.category || 'Uncategorized'}
        </motion.div>
      </div>
      
      {/* Menu Info */}
      <div className="p-3 sm:p-4 flex flex-col flex-grow">
        <div className="mb-1 sm:mb-2">
          <h3 className="font-bold text-gray-800 text-base sm:text-lg line-clamp-1">
            {menu.name}
          </h3>
          
          <div className="flex items-center gap-2 mt-1 sm:mt-1.5">
            {menu.status !== 'OUT_OF_STOCK' && (
              <span className="inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1"></span>
                Tersedia
              </span>
            )}
            {menu.status === 'OUT_OF_STOCK' && (
              <span className="inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-1"></span>
                Stok Habis
              </span>
            )}
          </div>
        </div>
        
        <p className="text-gray-600 text-sm mb-4">{menu.description}</p>
        
        {/* Add to Cart Button */}
        <button
          onClick={() => addToCart(menu, 1)}
          disabled={menu.status === 'OUT_OF_STOCK'}
          className="mt-auto bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          {t('menu.toCart')}
        </button>
      </div>
    </motion.div>
  ))}
</motion.div>
```

---

## 3. Halaman Checkout - Informasi Meja, Input Nama, dan Item Pesanan

Bagian ini merupakan komponen checkout yang menampilkan informasi meja yang digunakan, form input nama pelanggan, serta daftar item yang telah ditambahkan ke keranjang. Pelanggan dapat mengubah jumlah item atau menghapus item dari keranjang sebelum melanjutkan ke proses pembayaran.

```tsx
{/* Table Info Card */}
{tableInfo && (
  <motion.div className="bg-red-50 rounded-xl p-4 border border-red-100 shadow-sm">
    <div className="flex items-center gap-4">
      <motion.div className="bg-white p-3 rounded-xl text-red-500 shadow-sm">
        <FaUtensils size={22} />
      </motion.div>
      <div>
        <h4 className="font-bold text-gray-800 text-lg">Table {tableInfo.name}</h4>
        <p className="text-gray-600">
          {t('customerOrder.tableCapacity')}: {tableInfo.capacity} {tableInfo.capacity > 1 ? t('customerOrder.people') : t('customerOrder.person')}
        </p>
      </div>
    </div>
  </motion.div>
)}

{/* Customer Name Input */}
<motion.div>
  <label htmlFor="customerName" className="block text-gray-700 font-medium mb-2 flex items-center gap-2">
    <FaUser className="text-red-500" size={14} />
    {t('customerOrder.customerNameLabel')} <span className="text-red-500">*</span>
  </label>
  <input
    type="text"
    id="customerName"
    value={customerName}
    onChange={(e) => {
      setCustomerName(e.target.value);
      if (e.target.value.trim()) setCustomerNameError('');
    }}
    placeholder={t('customerOrder.customerNamePlaceholder')}
    className={`w-full px-4 py-3 border ${
      customerNameError ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300'
    } rounded-xl bg-white text-gray-700 focus:border-red-400 focus:ring-4 focus:ring-red-400/20 outline-none`}
  />
  {customerNameError && (
    <p className="mt-2 text-sm text-red-500 flex items-center gap-1">
      <FaInfo className="text-xs" /> {customerNameError}
    </p>
  )}
</motion.div>

{/* Order Items Section */}
<motion.div className="mt-6">
  <div className="flex items-center justify-between mb-4">
    <div className="flex items-center gap-2 text-gray-800">
      <FaUtensils className="text-red-500" size={14} />
      <span className="font-bold text-lg">{t('customerOrder.orderItemsTitle')}</span>
    </div>
    <span className="text-sm bg-red-100 text-red-600 px-3 py-1.5 rounded-full font-medium">
      {cart.items.length} {cart.items.length === 1 ? t('customerOrder.item') : t('customerOrder.items')}
    </span>
  </div>
  
  {/* Order Items List */}
  <div className="space-y-4 max-h-[35vh] overflow-y-auto">
    {cart.items.map((item) => (
      <motion.div 
        key={`item-${item.menuId}`}
        className="flex items-center justify-between bg-white p-4 rounded-xl border border-gray-100 shadow-sm"
      >
        <div className="flex items-start gap-3">
          <img 
            src={getMenuImageUrl(item.menu.name, item.menu?.imageUrl || '')} 
            alt={item.menu?.name} 
            className="w-16 h-16 object-cover rounded-lg"
          />
          <div>
            <h4 className="font-medium text-gray-800">{item.menu?.name}</h4>
            <div className="text-sm text-gray-500 mt-1">
              {formatCurrency(Number(item.price))} × {item.quantity}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="text-red-600 font-bold">
            {formatCurrency(Number(item.price) * item.quantity)}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => updateQuantity(item.menuId, Math.max(1, item.quantity - 1))}
              className="w-7 h-7 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-red-100 hover:text-red-500"
            >
              <FaMinus size={10} />
            </button>
            <span className="w-6 text-center font-medium text-sm">
              {item.quantity}
            </span>
            <button
              onClick={() => updateQuantity(item.menuId, item.quantity + 1)}
              className="w-7 h-7 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-red-100 hover:text-red-500"
            >
              <FaPlus size={10} />
            </button>
            <button
              onClick={() => removeFromCart(item.menuId)}
              className="ml-1 text-gray-400 hover:text-red-500"
            >
              <FaTrash size={14} />
            </button>
          </div>
        </div>
      </motion.div>
    ))}
  </div>
</motion.div>
```

---

## 4. Halaman Checkout - Ringkasan Pesanan, Metode Pembayaran, dan Tombol Submit

Bagian ini menampilkan ringkasan total pesanan (subtotal, biaya layanan, dan total), pilihan metode pembayaran (Tunai atau Digital), serta tombol untuk menyelesaikan pesanan. Sistem akan memproses pesanan sesuai dengan metode pembayaran yang dipilih pelanggan.

```tsx
{/* Order Summary */}
<motion.div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-5 border border-gray-100 shadow-sm">
  <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-3">
    <FaShoppingCart className="text-red-500" size={14} />
    <span className="text-lg">{t('customerOrder.orderSummaryTitle')}</span>
  </h3>
  
  <div className="space-y-3 pt-2">
    <div className="flex justify-between text-gray-600 items-center">
      <span>{t('customerOrder.subtotal')}</span>
      <span className="font-medium">{formatCurrency(cartTotal)}</span>
    </div>
    <div className="flex justify-between text-gray-600 items-center">
      <span>{t('customerOrder.serviceCharge')}</span>
      <span>{t('customerOrder.included')}</span>
    </div>
    <motion.div className="flex justify-between font-bold text-xl pt-4 border-t border-gray-200 mt-3">
      <span className="text-gray-800">{t('customerOrder.total')}</span>
      <span className="text-red-600">{formatCurrency(cartTotal)}</span>
    </motion.div>
  </div>
</motion.div>

{/* Payment Method Selection */}
<motion.div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-5 border border-gray-100 shadow-sm">
  <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-3">
    <FaMoneyBillWave className="text-green-500" size={14} />
    <span className="text-lg">{t('customerOrder.paymentMethodTitle')}</span>
  </h3>
  
  <div className="grid grid-cols-2 gap-3">
    {/* Cash Payment Option */}
    <button
      onClick={() => setPaymentMethod('CASH')}
      className={`p-4 rounded-xl border-2 transition-all ${
        paymentMethod === 'CASH'
          ? 'border-green-500 bg-gradient-to-br from-green-50 to-emerald-50 shadow-green-100'
          : 'border-gray-200 bg-white hover:border-green-300'
      }`}
    >
      <div className="flex flex-col items-center gap-2">
        <FaMoneyBillWave 
          size={28} 
          className={paymentMethod === 'CASH' ? 'text-green-500' : 'text-gray-400'}
        />
        <span className={`font-semibold text-sm ${
          paymentMethod === 'CASH' ? 'text-green-700' : 'text-gray-600'
        }`}>
          {t('customerOrder.cash')}
        </span>
        {paymentMethod === 'CASH' && (
          <FaCheckCircle className="text-green-500" />
        )}
      </div>
    </button>
    
    {/* Digital Payment Option */}
    <button
      onClick={() => setPaymentMethod('DIGITAL')}
      className={`p-4 rounded-xl border-2 transition-all ${
        paymentMethod === 'DIGITAL'
          ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-blue-100'
          : 'border-gray-200 bg-white hover:border-blue-300'
      }`}
    >
      <div className="flex flex-col items-center gap-2">
        <FaCreditCard 
          size={28} 
          className={paymentMethod === 'DIGITAL' ? 'text-blue-500' : 'text-gray-400'}
        />
        <span className={`font-semibold text-sm ${
          paymentMethod === 'DIGITAL' ? 'text-blue-700' : 'text-gray-600'
        }`}>
          {t('customerOrder.digital')}
        </span>
        {paymentMethod === 'DIGITAL' && (
          <FaCheckCircle className="text-blue-500" />
        )}
      </div>
    </button>
  </div>
  
  {/* Payment Method Info */}
  <div className="mt-3 text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
    {paymentMethod === 'CASH' ? (
      <p>{t('customerOrder.cashPaymentNote')}</p>
    ) : (
      <p>{t('customerOrder.digitalPaymentNote')}</p>
    )}
  </div>
</motion.div>

{/* Place Order Button */}
<motion.button
  onClick={handleSubmitOrder}
  disabled={isSubmitting || cart.items.length === 0}
  className={`w-full py-4 px-4 rounded-xl font-semibold text-white flex items-center justify-center gap-3 ${
    isSubmitting || cart.items.length === 0
      ? 'bg-gray-300 cursor-not-allowed'
      : 'bg-gradient-to-r from-red-500 via-red-600 to-red-500 shadow-lg'
  }`}
>
  {isSubmitting || isProcessingPayment ? (
    <>
      <FaSync />
      <span>
        {isProcessingPayment ? t('customerOrder.processingPayment') : t('customerOrder.creatingOrder')}
      </span>
    </>
  ) : (
    <>
      {paymentMethod === 'CASH' ? (
        <FaMoneyBillWave size={20} />
      ) : (
        <FaCreditCard size={20} />
      )}
      <span>
        {paymentMethod === 'CASH' ? t('customerOrder.placeOrderAndPayCashier') : t('customerOrder.payNow')}
      </span>
      <FaArrowRight size={16} />
    </>
  )}
</motion.button>
```

---

## 5. Halaman Manajemen Menu (Admin)

Bagian ini digunakan oleh administrator untuk mengelola menu restoran. Admin dapat melakukan operasi CRUD (Create, Read, Update, Delete) pada menu, melakukan pencarian menu berdasarkan nama atau kategori, memfilter menu berdasarkan kategori tertentu, serta mengubah status ketersediaan menu (Available/Out of Stock). Halaman ini menampilkan menu dalam dua mode tampilan yaitu Grid dan List, dengan setiap kartu menu menampilkan gambar, nama, harga, kategori, deskripsi, dan tombol aksi untuk edit, delete, serta toggle status.

```tsx
{/* Header Section */}
<motion.div className="flex items-center justify-between px-6 py-4 mb-4 bg-gradient-to-r from-primary-50 to-white rounded-xl border shadow-sm">
  <div>
    <h1 className="text-3xl font-bold text-gray-800">Menu Management</h1>
    <p className="text-gray-600 mt-1">Manage menu items, categories, and availability</p>
  </div>
  <Button
    color="primary"
    onClick={handleAddButtonClick}
    iconLeft={<FaPlus />}
    size="lg"
    className="hidden md:flex"
  >
    Add New Menu
  </Button>
</motion.div>

{/* Search and Filter Section */}
<div className="bg-white rounded-xl border shadow-sm mb-6">
  <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between p-5">
    <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
      {/* Search Input */}
      <div className="relative w-full sm:w-80">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">
          <FaSearch />
        </div>
        <input
          type="text"
          className="pl-11 pr-4 py-3 w-full border rounded-lg"
          placeholder="Search menu items..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      
      {/* Category Filter */}
      <div className="relative w-full sm:w-56">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">
          <FaFilter />
        </div>
        <select
          className="pl-11 pr-10 py-3 border rounded-lg w-full"
          value={selectedCategory || ''}
          onChange={(e) => setSelectedCategory(e.target.value || null)}
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>
    </div>
    
    {/* View Toggle */}
    <div className="flex items-center gap-4">
      <div className="flex items-center bg-gray-100 rounded-lg p-1">
        <button
          className={`px-3 py-2 rounded-md flex items-center gap-2 ${
            view === 'grid' ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-600'
          }`}
          onClick={() => setView('grid')}
        >
          <FaThLarge size={14} />
          <span className="text-sm font-medium">Grid</span>
        </button>
        <button
          className={`px-3 py-2 rounded-md flex items-center gap-2 ${
            view === 'table' ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-600'
          }`}
          onClick={() => setView('table')}
        >
          <FaList size={14} />
          <span className="text-sm font-medium">List</span>
        </button>
      </div>
    </div>
  </div>
</div>

{/* Menu Grid Display */}
{view === 'grid' && (
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
    {filteredMenus.map((menu) => (
      <MenuCard
        key={menu.id}
        menu={menu}
        isAdmin={true}
        onEdit={() => handleEditMenu(menu)}
        onDelete={() => handleDeleteMenu(menu.id)}
        onToggleStatus={(menu, newStatus) => handleToggleStatus(menu, newStatus)}
        onAddToCart={() => {}}
      />
    ))}
  </div>
)}

{/* CRUD Operations */}
const handleAddMenu = async (menuData: FormData | Omit<Menu, 'id'>) => {
  const newMenu = await MenuAPI.create(menuData);
  setMenus([...menus, newMenu]);
};

const handleUpdateMenu = async (menuData: FormData | Partial<Menu>) => {
  const updatedMenu = await MenuAPI.update(selectedMenu!.id, menuData);
  setMenus(menus.map(menu => menu.id === updatedMenu.id ? updatedMenu : menu));
};

const handleDeleteMenu = async (menuId: number) => {
  await MenuAPI.delete(menuId);
  setMenus(menus.filter(menu => menu.id !== menuId));
};

const handleToggleStatus = async (menu: Menu, newStatus: 'AVAILABLE' | 'OUT_OF_STOCK') => {
  const updatedMenu = await MenuAPI.update(menu.id, { status: newStatus });
  setMenus(menus.map(m => m.id === menu.id ? updatedMenu : m));
};

{/* Filter Logic */}
const filteredMenus = menus
  .filter(menu => {
    if (!selectedCategory) return true;
    return menu.category === selectedCategory;
  })
  .filter(menu => {
    if (!searchTerm) return true;
    const lowerSearchTerm = searchTerm.toLowerCase();
    return (
      menu.name.toLowerCase().includes(lowerSearchTerm) ||
      (menu.description || '').toLowerCase().includes(lowerSearchTerm) ||
      (menu.category || '').toLowerCase().includes(lowerSearchTerm)
    );
  });
```

---

## 6. Halaman Manajemen Meja (Admin)

Bagian ini digunakan oleh administrator untuk mengelola meja restoran. Admin dapat melihat ringkasan statistik meja (total, available, occupied, reserved), melakukan pencarian dan filter berdasarkan status meja, serta melakukan operasi CRUD (Create, Read, Update, Delete) pada meja. Setiap kartu meja menampilkan informasi nama, ID, kapasitas, status ketersediaan, dan tombol aksi untuk melihat QR Code, edit, serta hapus meja.

```tsx
{/* Header Section */}
<motion.div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
  <div>
    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center">
      <FaTable className="text-primary-500 mr-3" />
      Table Management
    </h1>
    <p className="mt-1 text-sm text-gray-500">Add, edit and manage restaurant tables</p>
  </div>
  
  <div className="flex gap-2">
    <Button variant="primary" onClick={handleAddButtonClick} iconLeft={<FaPlus />}>
      Add Table
    </Button>
    <Button variant="secondary" onClick={fetchTables} iconLeft={<FaSync />}>
      Refresh
    </Button>
  </div>
</motion.div>

{/* Stats Summary Cards */}
<motion.div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
  <Card icon={<FaTable />} label="Total Tables" value={stats.totalTables} />
  <Card icon={<FaCheckCircle />} label="Available Tables" value={stats.availableTables} />
  <Card icon={<FaUsers />} label="Occupied Tables" value={stats.occupiedTables} />
  <Card icon={<FaChair />} label="Reserved Tables" value={stats.reservedTables} />
</motion.div>

{/* Search and Filter Section */}
<motion.div className="bg-white rounded-xl shadow-lg p-5 mb-8 border">
  <div className="flex items-center mb-4">
    <FaFilter className="text-primary-500 mr-3" />
    <h2 className="text-lg font-semibold">Search & Filter</h2>
  </div>
  
  <div className="flex flex-col md:flex-row gap-4">
    <div className="relative flex-1">
      <FaSearch className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400" />
      <input
        type="text"
        placeholder="Search tables by name or ID..."
        className="w-full pl-10 pr-4 py-2.5 border rounded-lg"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
    </div>
    
    <div className="flex flex-wrap gap-3">
      <Button
        variant={statusFilter === "all" ? "primary" : "secondary"}
        onClick={() => setStatusFilter('all')}
      >
        All Tables
      </Button>
      <Button
        variant={statusFilter === TableStatus.AVAILABLE ? "primary" : "secondary"}
        onClick={() => setStatusFilter(TableStatus.AVAILABLE)}
        iconLeft={<FaCheckCircle />}
      >
        Available
      </Button>
      <Button
        variant={statusFilter === TableStatus.OCCUPIED ? "primary" : "secondary"}
        onClick={() => setStatusFilter(TableStatus.OCCUPIED)}
        iconLeft={<FaUsers />}
      >
        Occupied
      </Button>
      <Button
        variant={statusFilter === TableStatus.RESERVED ? "primary" : "secondary"}
        onClick={() => setStatusFilter(TableStatus.RESERVED)}
        iconLeft={<FaChair />}
      >
        Reserved
      </Button>
    </div>
  </div>
</motion.div>

{/* Table Cards Grid */}
<motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {filteredTables.map((table, index) => (
    <motion.div
      key={table.id}
      className="bg-white rounded-xl shadow-lg overflow-hidden border"
      whileHover={{ y: -8, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)" }}
    >
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-3 ${
              table.status === TableStatus.AVAILABLE 
                ? 'bg-green-100 text-green-600'
                : table.status === TableStatus.OCCUPIED
                ? 'bg-red-100 text-red-600'
                : 'bg-amber-100 text-amber-600'
            }`}>
              <FaChair size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">{table.name}</h3>
              <p className="text-sm text-gray-500">ID: {table.id}</p>
            </div>
          </div>
          {getStatusLabel(table.status)}
        </div>
        
        <div className="flex items-center mb-4">
          <div className="flex items-center bg-gray-100 px-3 py-1 rounded-full">
            <FaUsers className="text-primary-500 mr-2" size={14} />
            <span className="text-sm font-medium">Capacity: {table.capacity}</span>
          </div>
        </div>
        
        <div className="flex justify-end gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleShowQRCode(table)}
            iconLeft={<FaQrcode />}
          >
            QR Code
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => handleEditTable(table)}
            iconLeft={<FaEdit />}
          >
            Edit
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              setTableToDelete(table.id);
              setIsConfirmDialogOpen(true);
            }}
            iconLeft={<FaTrash />}
          >
            Delete
          </Button>
        </div>
      </div>
    </motion.div>
  ))}
</motion.div>

{/* CRUD Operations */}
const handleAddTable = async (tableData: Omit<Table, 'id'>) => {
  const newTable = await TableAPI.create(tableData);
  setTables([...tables, newTable]);
};

const handleUpdateTable = async (tableData: Partial<Table>) => {
  const updatedTable = await TableAPI.update(selectedTable!.id, tableData);
  setTables(tables.map(table => table.id === updatedTable.id ? updatedTable : table));
};

const handleDeleteTable = async (tableId: number) => {
  await TableAPI.delete(tableId);
  setTables(tables.filter(table => table.id !== tableId));
};

{/* Filter Logic */}
const filteredTables = safeTables
  .filter(table => {
    if (statusFilter === 'all') return true;
    return table.status === statusFilter;
  })
  .filter(table => {
    if (!searchTerm) return true;
    const searchTermLower = searchTerm.toLowerCase();
    return table.name.toLowerCase().includes(searchTermLower) || 
           table.id.toString().includes(searchTermLower);
  });

{/* Get Table Statistics */}
const getTableStats = () => {
  const totalTables = safeTables.length;
  const availableTables = safeTables.filter(table => table.status === TableStatus.AVAILABLE).length;
  const occupiedTables = safeTables.filter(table => table.status === TableStatus.OCCUPIED).length;
  const reservedTables = safeTables.filter(table => table.status === TableStatus.RESERVED).length;
  
  return {
    totalTables,
    availableTables,
    occupiedTables,
    reservedTables
  };
};
```

---

## 7. Halaman Analytics Dashboard (Admin)

Bagian ini digunakan oleh administrator untuk memantau performa bisnis restoran melalui berbagai metrik dan laporan. Admin dapat melihat ringkasan data seperti total pesanan, pendapatan, dan jumlah item yang terjual dalam periode waktu tertentu (hari ini, 7 hari terakhir, atau 30 hari terakhir). Halaman ini juga menyediakan visualisasi data dalam bentuk grafik (bar chart, pie chart, line chart) untuk menampilkan tren penjualan, item terpopuler, distribusi penjualan, dan performa meja. Sistem ini juga menyediakan fungsionalitas untuk mengekspor laporan ke format Excel.

```tsx
{/* Header Section */}
<motion.div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
  <div>
    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center">
      <FaChartBar className="text-primary-500 mr-3" />
      Analytics Dashboard
    </h1>
    <p className="mt-1 text-sm text-gray-500 flex items-center">
      <FaRegClock className="mr-2" />
      Data updated as of {new Date().toLocaleString()}
    </p>
  </div>
  
  <Button
    variant="primary"
    onClick={exportToExcel}
    isLoading={isExporting}
    iconLeft={<FaFileExcel />}
  >
    Export Report
  </Button>
</motion.div>

{/* Time Filter Section */}
<motion.div className="bg-white rounded-xl shadow-lg p-5 mb-8 border">
  <div className="flex items-center mb-4">
    <FaFilter className="text-primary-500 mr-3" />
    <h2 className="text-lg font-semibold">Time Period</h2>
  </div>
  
  <div className="flex flex-wrap gap-3">
    <Button
      variant={timeFilter === 'today' ? 'primary' : 'secondary'}
      onClick={() => setTimeFilter('today')}
      iconLeft={<FaCalendarDay />}
    >
      Today
    </Button>
    <Button
      variant={timeFilter === 'week' ? 'primary' : 'secondary'}
      onClick={() => setTimeFilter('week')}
      iconLeft={<FaCalendarWeek />}
    >
      Last 7 Days
    </Button>
    <Button
      variant={timeFilter === 'month' ? 'primary' : 'secondary'}
      onClick={() => setTimeFilter('month')}
      iconLeft={<FaCalendarDay />}
    >
      Last 30 Days
    </Button>
  </div>
</motion.div>

{/* Stats Overview Cards */}
<motion.div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
  {/* Total Orders Card */}
  <motion.div className="bg-white rounded-xl shadow-lg overflow-hidden border">
    <div className="p-6">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-gray-500">Total Orders</p>
          <h3 className="text-3xl font-bold text-gray-800 mt-1">{stats.totalOrders}</h3>
          <div className="flex items-center mt-2">
            <span className="text-xs text-green-500 font-semibold flex items-center">
              <FaArrowUp className="mr-1" size={10} />12%
            </span>
            <span className="text-xs text-gray-500 ml-2">vs. previous period</span>
          </div>
        </div>
        <div className="w-14 h-14 bg-primary-100 rounded-xl flex items-center justify-center">
          <FaShoppingCart className="text-xl text-primary-500" />
        </div>
      </div>
    </div>
    <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-6 py-2.5 text-white">
      <div className="text-xs font-medium">Today's orders</div>
    </div>
  </motion.div>

  {/* Total Revenue Card */}
  <motion.div className="bg-white rounded-xl shadow-lg overflow-hidden border">
    <div className="p-6">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-gray-500">Total Revenue</p>
          <h3 className="text-3xl font-bold text-gray-800 mt-1">{formatCurrency(stats.totalSales)}</h3>
          <div className="flex items-center mt-2">
            <span className="text-xs text-green-500 font-semibold flex items-center">
              <FaArrowUp className="mr-1" size={10} />8%
            </span>
            <span className="text-xs text-gray-500 ml-2">vs. previous period</span>
          </div>
        </div>
        <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center">
          <FaMoneyBillWave className="text-xl text-green-500" />
        </div>
      </div>
    </div>
    <div className="bg-gradient-to-r from-green-500 to-green-600 px-6 py-2.5 text-white">
      <div className="text-xs font-medium">Today's revenue</div>
    </div>
  </motion.div>

  {/* Items Sold Card */}
  <motion.div className="bg-white rounded-xl shadow-lg overflow-hidden border">
    <div className="p-6">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-gray-500">Items Sold</p>
          <h3 className="text-3xl font-bold text-gray-800 mt-1">{stats.totalItems}</h3>
          <div className="flex items-center mt-2">
            <span className="text-xs text-green-500 font-semibold flex items-center">
              <FaArrowUp className="mr-1" size={10} />15%
            </span>
            <span className="text-xs text-gray-500 ml-2">vs. previous period</span>
          </div>
        </div>
        <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center">
          <FaUtensils className="text-xl text-blue-500" />
        </div>
      </div>
    </div>
    <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-2.5 text-white">
      <div className="text-xs font-medium">Today's items</div>
    </div>
  </motion.div>
</motion.div>

{/* Fetch Analytics Data */}
useEffect(() => {
  const fetchAnalytics = async () => {
    setStats(prev => ({ ...prev, isLoading: true }));
    
    let dateRange = timeFilter === 'today'
      ? { start: formatDateForAPI(new Date()), end: formatDateForAPI(new Date()) }
      : timeFilter === 'week'
        ? calculateDateRange(7)
        : calculateDateRange(30);

    let orderHistory = await OrderAPI.getOrderHistory({ 
      startDate: dateRange.start, 
      endDate: dateRange.end 
    });
    
    const completedOrders = orderHistory.filter(order => 
      isDateInRange(order.orderDate || order.createdAt, dateRange.start, dateRange.end) && 
      order.status?.toUpperCase() === 'COMPLETED'
    );
    
    const totalSales = completedOrders.reduce((sum, order) => sum + Number(order.totalPrice || 0), 0);
    const totalItems = completedOrders.reduce((sum, order) => {
      return sum + (order.items?.reduce((itemSum: number, item: any) => itemSum + (item.quantity || 0), 0) || 0);
    }, 0);
    
    setStats(prev => ({ 
      ...prev, 
      totalOrders: completedOrders.length, 
      totalSales, 
      totalItems, 
      isLoading: false 
    }));
  };
  fetchAnalytics();
}, [timeFilter]);

{/* Sales Trend Chart */}
<motion.div className="bg-white rounded-xl shadow-lg overflow-hidden border mb-8">
  <div className="p-6 border-b">
    <h3 className="text-lg font-semibold flex items-center">
      <FaChartBar className="text-primary-500 mr-3" />
      Sales Trend
    </h3>
    <p className="text-sm text-gray-500 mt-1">Revenue pattern over time</p>
  </div>
  
  <div className="p-4">
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={generateSalesTrendData(timeFilter, stats.totalSales)}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis tickFormatter={(value) => formatCurrency(value)} />
        <Tooltip formatter={(value: number) => formatCurrency(value)} />
        <Area 
          type="monotone" 
          dataKey="value" 
          name="Revenue" 
          stroke="#ef4444" 
          fill="url(#colorSales)" 
        />
      </AreaChart>
    </ResponsiveContainer>
  </div>
</motion.div>

{/* Popular Items Chart */}
<motion.div className="bg-white rounded-xl shadow-lg overflow-hidden border">
  <div className="p-6 border-b">
    <h3 className="text-lg font-semibold flex items-center">
      <FaChartBar className="text-primary-500 mr-3" />
      Most Popular Items
    </h3>
    <p className="text-sm text-gray-500 mt-1">Quantity of each item sold during this period</p>
  </div>
  
  {stats.popularItems.length === 0 ? (
    <div className="p-8 text-center">
      <p className="text-gray-500">No sales data available for this period</p>
    </div>
  ) : (
    <div className="p-4">
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={stats.popularItems}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="menuName" angle={-45} textAnchor="end" height={70} />
          <YAxis />
          <Tooltip />
          <Bar dataKey="count" name="Quantity Sold" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )}
</motion.div>

{/* Export to Excel Function */}
const exportToExcel = async () => {
  setIsExporting(true);
  
  let dateRange = timeFilter === 'today'
    ? { start: formatDateForAPI(new Date()), end: formatDateForAPI(new Date()) }
    : timeFilter === 'week'
      ? calculateDateRange(7)
      : calculateDateRange(30);

  const orderHistory = await OrderAPI.getOrderHistory({
    startDate: dateRange.start,
    endDate: dateRange.end
  });

  const exportData = orderHistory.map(order => ({
    'Order ID': order.dailyOrderId || order.id,
    'Date': order.orderDate,
    'Table': `Table ${order.tableId}`,
    'Total Amount': order.totalPrice,
    'Status': order.status
  }));

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(exportData);
  XLSX.utils.book_append_sheet(wb, ws, 'Orders');
  XLSX.writeFile(wb, `Restaurant_Report_${dateRange.start}_to_${dateRange.end}.xlsx`);
  
  setIsExporting(false);
};
```
