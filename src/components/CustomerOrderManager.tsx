import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as XLSX from 'xlsx';
import { 
  Users, 
  ShoppingBag, 
  ShoppingCart, 
  CreditCard, 
  MessageSquare, 
  Copy, 
  CheckCircle, 
  ChevronRight, 
  ChevronLeft,
  Download,
  Upload,
  Eye,
  FileText,
  Search, 
  Filter, 
  Plus, 
  TrendingUp, 
  RefreshCw, 
  ExternalLink, 
  AlertCircle,
  Truck,
  MapPin,
  QrCode,
  DollarSign,
  UserCheck,
  Check,
  X,
  FileSpreadsheet,
  Edit,
  Trash2,
  AlertTriangle
} from 'lucide-react';

// Interfaces for Database Structures
interface Customer {
  CustomerID: string;
  FullName: string;
  WhatsAppNumber: string;
  Email: string;
  ShippingAddress: string;
  City: string;
  JoinDate: string;
  TotalOrders: number;
  TotalSpend: number;
}

interface CartItem {
  CartItemID: string;
  CustomerID: string;
  SKU: string;
  ProductName: string;
  VariantCombination: string;
  Qty: number;
  UnitPrice: number;
  WeightPerUnit: number; // in grams
}

interface Order {
  OrderID: string;
  CustomerID: string;
  CustomerName: string;
  WhatsAppNumber: string;
  ShippingAddress: string;
  PaymentMethod: string;
  TotalAmount: number;
  TotalWeight: number; // in grams
  OrderStatus: 'pending' | 'processing' | 'shipped' | 'completed' | 'cancelled';
  CreatedAt: string;
}

interface OrderItem {
  OrderItemID: string;
  OrderID: string;
  SKU: string;
  ProductName: string;
  VariantCombination: string;
  Qty: number;
  UnitPrice: number;
  Subtotal: number;
}

interface PaymentAccount {
  MethodID: string;
  Type: 'Bank Transfer' | 'QRIS' | 'E-Wallet' | 'Cash on Delivery';
  ProviderName: string; // e.g. BCA, ShopeePay
  AccountHolder: string;
  AccountNumberOrURL: string;
  IsActive: boolean;
}

export default function CustomerOrderManager() {
  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'customers' | 'carts' | 'payments'>('orders');
  
  // Custom Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);
  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // --- MOCK DATABASE (PRESET SHEET RECORDS) ---
  // --- MOCK DATABASE (PRESET SHEET RECORDS WITH LOCALSTORAGE BACKUP) ---
  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('hasastore_customers');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [
      { CustomerID: 'CUST-001', FullName: 'Siti Rahmawati', WhatsAppNumber: '6281234567890', Email: 'siti@mail.com', ShippingAddress: 'Jl. Malioboro No. 42, Sleman', City: 'Yogyakarta', JoinDate: '2026-05-30T10:00:00Z', TotalOrders: 3, TotalSpend: 475000 },
      { CustomerID: 'CUST-002', FullName: 'Budi Santoso', WhatsAppNumber: '6287799887766', Email: 'budi.san@yahoo.com', ShippingAddress: 'Jl. Sudirman Gg. Melati No. 8', City: 'Bandung', JoinDate: '2026-05-31T08:15:00Z', TotalOrders: 1, TotalSpend: 195000 },
      { CustomerID: 'CUST-003', FullName: 'Agus Pratama', WhatsAppNumber: '6289911223344', Email: 'agus.pratama@gmail.com', ShippingAddress: 'Sentra Bisnis Sentul Barat Blok E', City: 'Bogor', JoinDate: '2026-05-31T12:45:00Z', TotalOrders: 0, TotalSpend: 0 },
    ];
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('hasastore_orders');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [
      { OrderID: 'ORD-20260531-01', CustomerID: 'CUST-001', CustomerName: 'Siti Rahmawati', WhatsAppNumber: '6281234567890', ShippingAddress: 'Jl. Malioboro No. 42, Sleman, Yogyakarta', PaymentMethod: 'BCA Transfer', TotalAmount: 285000, TotalWeight: 750, OrderStatus: 'processing', CreatedAt: '2026-05-31T14:20:00Z' },
      { OrderID: 'ORD-20260531-02', CustomerID: 'CUST-002', CustomerName: 'Budi Santoso', WhatsAppNumber: '6287799887766', ShippingAddress: 'Jl. Sudirman Gg. Melati No. 8, Bandung', PaymentMethod: 'QRIS Gopay', TotalAmount: 195000, TotalWeight: 500, OrderStatus: 'pending', CreatedAt: '2026-05-31T15:10:00Z' },
    ];
  });

  const [orderItems, setOrderItems] = useState<OrderItem[]>(() => {
    const saved = localStorage.getItem('hasastore_orderitems');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [
      { OrderItemID: 'OITEM-001', OrderID: 'ORD-20260531-01', SKU: 'HAS-KAOS-HITAM-M', ProductName: 'Kaos Polos Premium Hasa', VariantCombination: 'Hitam-M', Qty: 2, UnitPrice: 95000, Subtotal: 190000 },
      { OrderItemID: 'OITEM-002', OrderID: 'ORD-20260531-01', SKU: 'HAS-KAOS-PUTIH-L', ProductName: 'Kaos Polos Premium Hasa', VariantCombination: 'Putih-L', Qty: 1, UnitPrice: 95000, Subtotal: 95000 },
      { OrderItemID: 'OITEM-003', OrderID: 'ORD-20260531-02', SKU: 'HAS-KEM-MERAH-M', ProductName: 'Kemeja Slimfit Flanel', VariantCombination: 'Merah-M', Qty: 1, UnitPrice: 175000, Subtotal: 175000 },
      { OrderItemID: 'OITEM-004', OrderID: 'ORD-20260531-02', SKU: 'HAS-KAOS-PUTIH-L', ProductName: 'Kaos Polos Premium Hasa', VariantCombination: 'Putih-L', Qty: 1, UnitPrice: 20000, Subtotal: 20000 },
    ];
  });

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('hasastore_cartitems');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [
      { CartItemID: 'CART-001', CustomerID: 'CUST-003', SKU: 'HAS-KAOS-HITAM-M', ProductName: 'Kaos Polos Premium Hasa', VariantCombination: 'Hitam-M', Qty: 1, UnitPrice: 95000, WeightPerUnit: 250 },
      { CartItemID: 'CART-002', CustomerID: 'CUST-003', SKU: 'HAS-KEM-MERAH-XL', ProductName: 'Kemeja Slimfit Flanel', VariantCombination: 'Merah-XL', Qty: 2, UnitPrice: 185000, WeightPerUnit: 350 },
    ];
  });

  const [paymentAccounts, setPaymentAccounts] = useState<PaymentAccount[]>(() => {
    const saved = localStorage.getItem('hasastore_paymentaccounts');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [
      { MethodID: 'PM-01', Type: 'Bank Transfer', ProviderName: 'BCA (Bank Central Asia)', AccountHolder: 'Hasa Store Yogyakarta', AccountNumberOrURL: '8023490012', IsActive: true },
      { MethodID: 'PM-02', Type: 'Bank Transfer', ProviderName: 'Mandiri', AccountHolder: 'Hasa Developer Group', AccountNumberOrURL: '1370008892211', IsActive: true },
      { MethodID: 'PM-03', Type: 'QRIS', ProviderName: 'QRIS All Payment / ShopeePay', AccountHolder: 'HASASTORE DIGITAL', AccountNumberOrURL: 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=qris_simulated_payload_hasastore', IsActive: true },
      { MethodID: 'PM-04', Type: 'Cash on Delivery', ProviderName: 'COD (Bayar di Tempat)', AccountHolder: 'Kurir Rekanan J&T / Sicepat', AccountNumberOrURL: 'Tunai saat serah terima barang', IsActive: false },
    ];
  });

  // Automatically persist states with localStorage effects
  useEffect(() => {
    localStorage.setItem('hasastore_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('hasastore_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('hasastore_orderitems', JSON.stringify(orderItems));
  }, [orderItems]);

  useEffect(() => {
    localStorage.setItem('hasastore_cartitems', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem('hasastore_paymentaccounts', JSON.stringify(paymentAccounts));
  }, [paymentAccounts]);

  // --- COMPONENT STATE ---
  const [orderQuery, setOrderQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [selectedOrderID, setSelectedOrderID] = useState<string | null>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [editingOrderID, setEditingOrderID] = useState<string | null>(null);
  const [oFormCustomerName, setOFormCustomerName] = useState('');
  const [oFormWhatsAppNumber, setOFormWhatsAppNumber] = useState('');
  const [oFormPaymentMethod, setOFormPaymentMethod] = useState('');
  const [oFormShippingAddress, setOFormShippingAddress] = useState('');
  const [oFormOrderStatus, setOFormOrderStatus] = useState<Order['OrderStatus']>('pending');
  const [oFormTotalAmount, setOFormTotalAmount] = useState<number>(0);

  // Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    isLoading: boolean;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    isLoading: false
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && confirmModal.isOpen) {
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmModal.isOpen]);
  
  const [customerQuery, setCustomerQuery] = useState('');
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [cFormName, setCFormName] = useState('');
  const [cFormPhone, setCFormPhone] = useState('628');
  const [cFormEmail, setCFormEmail] = useState('');
  const [cFormAddress, setCFormAddress] = useState('');
  const [cFormCity, setCFormCity] = useState('');
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [customerPage, setCustomerPage] = useState(1);
  const [customerRowsPerPage, setCustomerRowsPerPage] = useState<number | 'all'>(5);
  const [selectedViewCustomer, setSelectedViewCustomer] = useState<Customer | null>(null);

  // checkout simulator trigger
  const [isCheckoutSimulatorOpen, setIsCheckoutSimulatorOpen] = useState(false);
  const [simCustomer, setSimCustomer] = useState('CUST-001');
  const [simPayment, setSimPayment] = useState('Bank Transfer - BCA');
  const [simCartList, setSimCartList] = useState<Array<{sku: string; name: string; variant: string; qty: number; price: number; weight: number}>>([
    { sku: 'HAS-KAOS-HITAM-M', name: 'Kaos Polos Premium Hasa', variant: 'Hitam-M', qty: 2, price: 95000, weight: 250 },
    { sku: 'HAS-KEM-MERAH-M', name: 'Kemeja Slimfit Flanel', variant: 'Merah-M', qty: 1, price: 175000, weight: 350 }
  ]);

  // Payment account Form
  const [isPaymentAccountModalOpen, setIsPaymentAccountModalOpen] = useState(false);
  const [payType, setPayType] = useState<PaymentAccount['Type']>('Bank Transfer');
  const [payProvider, setPayProvider] = useState('');
  const [payHolder, setPayHolder] = useState('');
  const [payNoOrURL, setPayNoOrURL] = useState('');
  const [payActive, setPayActive] = useState(true);
  const [editingPaymentAccount, setEditingPaymentAccount] = useState<PaymentAccount | null>(null);

  // --- HANDLERS & LOGIC ---

  // Order Details Modal Toggle
  const orderDetails = useMemo(() => {
    if (!selectedOrderID) return null;
    const parent = orders.find(o => o.OrderID === selectedOrderID);
    if (!parent) return null;
    const items = orderItems.filter(item => item.OrderID === selectedOrderID);
    return { ...parent, items };
  }, [selectedOrderID, orders, orderItems]);

  const handleUpdateOrderStatus = (orderId: string, status: Order['OrderStatus']) => {
    setOrders(orders.map(o => {
      if (o.OrderID === orderId) {
        showToast(`Status Order #${orderId} berhasil diupdate menjadi: ${status.toUpperCase()}!`);
        return { ...o, OrderStatus: status };
      }
      return o;
    }));
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders(orders.filter(o => o.OrderID !== orderId));
    setOrderItems(orderItems.filter(oi => oi.OrderID !== orderId));
    showToast(`Order #${orderId} berhasil dihapus dari log database.`);
  };

  const handleTriggerDeleteOrder = (orderId: string) => {
    setConfirmModal({
      isOpen: true,
      title: `Hapus Order #${orderId}?`,
      message: 'Apakah Anda yakin ingin menghapus catatan order ini secara permanen? Pasangan data baris order items terkait juga akan dibersihkan dari log basis data.',
      isLoading: false,
      onConfirm: () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        setTimeout(() => {
          setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: () => {}, isLoading: false });
          handleDeleteOrder(orderId);
        }, 800);
      }
    });
  };

  const handleSaveOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oFormCustomerName.trim()) {
      showToast('Nama pelanggan wajib diisi!', 'error');
      return;
    }
    setOrders(orders.map(o => {
      if (o.OrderID === editingOrderID) {
        showToast(`Order #${editingOrderID} berhasil diperbarui.`);
        return {
          ...o,
          CustomerName: oFormCustomerName,
          WhatsAppNumber: oFormWhatsAppNumber,
          PaymentMethod: oFormPaymentMethod,
          ShippingAddress: oFormShippingAddress,
          OrderStatus: oFormOrderStatus,
          TotalAmount: oFormTotalAmount,
        };
      }
      return o;
    }));
    setIsOrderModalOpen(false);
    setEditingOrderID(null);
  };

  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cFormName.trim()) {
      showToast('Nama lengkap wajib diisi!', 'error');
      return;
    }
    
    if (editingCustomer) {
      setCustomers(customers.map(c => {
        if (c.CustomerID === editingCustomer.CustomerID) {
          return {
            ...c,
            FullName: cFormName,
            WhatsAppNumber: cFormPhone,
            Email: cFormEmail,
            ShippingAddress: cFormAddress,
            City: cFormCity
          };
        }
        return c;
      }));
      showToast(`Data pelanggan "${cFormName}" berhasil diperbarui.`);
    } else {
      const newCust: Customer = {
        CustomerID: 'CUST-' + new Date().getTime(),
        FullName: cFormName,
        WhatsAppNumber: cFormPhone,
        Email: cFormEmail,
        ShippingAddress: cFormAddress,
        City: cFormCity,
        JoinDate: new Date().toISOString(),
        TotalOrders: 0,
        TotalSpend: 0
      };
      setCustomers([...customers, newCust]);
      showToast(`Pelanggan baru "${cFormName}" sukses ditambahkan ke basis data.`);
    }

    setIsCustomerModalOpen(false);
    resetCustomerForm();
  };

  const resetCustomerForm = () => {
    setEditingCustomer(null);
    setCFormName('');
    setCFormPhone('628');
    setCFormEmail('');
    setCFormAddress('');
    setCFormCity('');
  };

  const handleEditCustomerClick = (cust: Customer) => {
    setEditingCustomer(cust);
    setCFormName(cust.FullName);
    setCFormPhone(cust.WhatsAppNumber);
    setCFormEmail(cust.Email);
    setCFormAddress(cust.ShippingAddress);
    setCFormCity(cust.City);
    setIsCustomerModalOpen(true);
  };

  const handleDeleteCustomer = (customerId: string) => {
    setCustomers(customers.filter(c => c.CustomerID !== customerId));
    showToast('Customer berhasil dihapus.', 'info');
  };

  const handleTriggerDeleteCustomer = (customerId: string) => {
    const cust = customers.find(c => c.CustomerID === customerId);
    const name = cust ? cust.FullName : customerId;
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Pelanggan Toko?',
      message: `Apakah Anda yakin ingin menghapus pelanggan "${name}" (${customerId}) secara data fisik di basis data?`,
      isLoading: false,
      onConfirm: () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        setTimeout(() => {
          setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: () => {}, isLoading: false });
          handleDeleteCustomer(customerId);
        }, 800);
      }
    });
  };

  // --- IMPORT & EXPORT CUSTOMER UTILITIES ---
  const handleExportCSV = () => {
    const headers = ['CustomerID', 'FullName', 'WhatsAppNumber', 'Email', 'ShippingAddress', 'City', 'TotalOrders', 'TotalSpend', 'JoinDate'];
    const rows = customers.map(c => [
      `"${c.CustomerID}"`,
      `"${c.FullName.replace(/"/g, '""')}"`,
      `"${c.WhatsAppNumber}"`,
      `"${c.Email || ''}"`,
      `"${(c.ShippingAddress || '').replace(/"/g, '""')}"`,
      `"${c.City}"`,
      c.TotalOrders,
      c.TotalSpend,
      `"${c.JoinDate}"`
    ]);
    
    const csvContent = "\uFEFF" + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `database_pelanggan_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Database Pelanggan berhasil diekspor ke CSV.');
  };

  const handleExportExcel = () => {
    // Memetakan data pelanggan ke format baris dengan header bahasa Indonesia yang jelas
    const excelData = customers.map(c => ({
      'Customer ID': c.CustomerID,
      'Nama Lengkap': c.FullName,
      'No. WhatsApp': `+${c.WhatsAppNumber}`,
      'Email': c.Email || '-',
      'Alamat Pengiriman': c.ShippingAddress,
      'Kota/Kabupaten': c.City,
      'Total Order': c.TotalOrders,
      'Total Belanja (LTV Rp)': c.TotalSpend,
      'Tanggal Bergabung': new Date(c.JoinDate).toLocaleDateString('id-ID')
    }));

    // Membuat worksheet baru dari JSON array
    const worksheet = XLSX.utils.json_to_sheet(excelData);

    // Mengatur lebar kolom agar tampilan tabel profesional & rapi secara default
    worksheet['!cols'] = [
      { wch: 15 }, // Customer ID
      { wch: 25 }, // Nama Lengkap
      { wch: 18 }, // No. WhatsApp
      { wch: 25 }, // Email
      { wch: 45 }, // Alamat Pengiriman
      { wch: 20 }, // Kota/Kabupaten
      { wch: 12 }, // Total Order
      { wch: 20 }, // Total Belanja
      { wch: 18 }  // Tanggal Bergabung
    ];

    // Membuat workbook (lembar kerja utuh)
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Database Pelanggan");

    // Mengunduh berkas dengan format .xlsx asli secara langsung tanpa peringatan extensi
    XLSX.writeFile(workbook, `database_pelanggan_${new Date().toISOString().split('T')[0]}.xlsx`);
    
    showToast('Database Pelanggan berhasil diekspor ke Excel asli (.xlsx) tanpa warning.');
  };

  const handleExportPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      showToast('Gagal memproses ekspor PDF, pop-up diblokir browser!', 'error');
      return;
    }
    
    let rowsHtml = '';
    customers.forEach((c) => {
      rowsHtml += `
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 10px; font-family: monospace; font-size: 11px;">${c.CustomerID}</td>
          <td style="padding: 10px; font-weight: bold;">${c.FullName}</td>
          <td style="padding: 10px;">+${c.WhatsAppNumber}</td>
          <td style="padding: 10px; font-size: 11px;">${c.Email || '-'}</td>
          <td style="padding: 10px; font-size: 11px; max-width: 200px;">${c.ShippingAddress}, ${c.City}</td>
          <td style="padding: 10px; text-align: center;">${c.TotalOrders}x</td>
          <td style="padding: 10px; text-align: right; font-weight: bold; color: #4F46E5;">Rp${c.TotalSpend.toLocaleString('id-ID')}</td>
        </tr>
      `;
    });
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Database Pelanggan | HasaStore CMS</title>
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; padding: 40px; }
            .header { border-bottom: 2px solid #4f46e5; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: flex-end; }
            .title { font-size: 24px; font-weight: bold; color: #1f2937; margin: 0; }
            .info { font-size: 12px; color: #64748b; text-align: right; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th { background-color: #f1f5f9; color: #475569; font-weight: bold; text-align: left; padding: 12px 10px; border-bottom: 2px solid #cbd5e1; font-size: 12px; }
            td { font-size: 12px; }
            .footer { margin-top: 50px; font-size: 11px; text-align: center; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 20px; }
            @media print {
              body { padding: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1 class="title">REKAP DATABASE PELANGGAN</h1>
              <p style="margin: 5px 0 0px 0; font-size: 14px; color: #4F46E5; font-weight: bold;">HasaStore Blogger E-Commerce CMS</p>
            </div>
            <div class="info">
              <p style="margin: 0;">Dicetak: ${new Date().toLocaleString('id-ID')}</p>
              <p style="margin: 4px 0 0 0;">Total Records: ${customers.length} Pelanggan</p>
            </div>
          </div>
          
          <div class="no-print" style="margin-bottom: 20px; background-color: #e0e7ff; padding: 12px; border-radius: 8px; border: 1px solid #c7d2fe; font-size: 12px; color: #3730a3; font-weight: bold;">
            💡 Tips: Di jendela print yang muncul, pilih opsi <strong>"Save as PDF" / "Simpan sebagai PDF"</strong> pada pilihan printer tujuan untuk menyimpannya sebagai berkas PDF berkualitas tinggi.
          </div>
          
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nama Pelanggan</th>
                <th>No. WhatsApp</th>
                <th>Email</th>
                <th>Alamat & Kota</th>
                <th style="text-align: center;">Orders</th>
                <th style="text-align: right;">Total Belanja</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
          
          <div class="footer">
            <p>© 2026 HasaStore E-Commerce Blogspot CMS. All system logs and data records are protected by audit limits.</p>
          </div>
          
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 500);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
    showToast('Jendela Print PDF berhasil dibuat.');
  };

  const downloadCSVTemplate = () => {
    const headers = ['CustomerID', 'FullName', 'WhatsAppNumber', 'Email', 'ShippingAddress', 'City', 'TotalOrders', 'TotalSpend', 'JoinDate'];
    const sampleRow = ['CUST-SAMPLE', 'John Doe', '6281234567890', 'john@example.com', 'Jl. Jenderal Sudirman No. 1', 'Jakarta', '1', '150000', new Date().toISOString()];
    
    const csvContent = "\uFEFF" + [headers.join(','), sampleRow.join(',')].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `template_import_pelanggan.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Template CSV berhasil diunduh. Gunakan ini sebagai acuan impor.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;
      
      const lines = text.split(/\\r\\n|\\n/);
      if (lines.length <= 1) {
        showToast('File kosong atau format salah!', 'error');
        return;
      }
      
      const newCustomersList = [...customers];
      let addedCount = 0;
      
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        const columns = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
        if (columns.length >= 2) {
          const id = columns[0]?.replace(/^"|"$/g, '').trim() || ('CUST-' + (new Date().getTime() + i));
          const name = columns[1]?.replace(/^"|"$/g, '').trim();
          const phone = (columns[2] || '').replace(/^"|"$/g, '').trim() || '628';
          const email = (columns[3] || '').replace(/^"|"$/g, '').trim();
          const address = (columns[4] || '').replace(/^"|"$/g, '').trim();
          const city = (columns[5] || '').replace(/^"|"$/g, '').trim();
          const spendStr = (columns[6] || '').replace(/^"|"$/g, '').trim() || '0';
          const ordersStr = (columns[7] || '').replace(/^"|"$/g, '').trim() || '0';
          
          if (name && !newCustomersList.some(c => c.WhatsAppNumber === phone || c.CustomerID === id)) {
            newCustomersList.push({
              CustomerID: id,
              FullName: name,
              WhatsAppNumber: phone,
              Email: email,
              ShippingAddress: address,
              City: city,
              JoinDate: new Date().toISOString(),
              TotalOrders: parseInt(ordersStr) || 0,
              TotalSpend: parseFloat(spendStr) || 0
            });
            addedCount++;
          }
        }
      }
      
      if (addedCount > 0) {
        setCustomers(newCustomersList);
        setCustomerPage(1);
        showToast(`Berhasil mengimpor \${addedCount} data pelanggan baru!`);
      } else {
        showToast('Tidak ada data baru yang divalidasi. Periksa apakah ID atau No WhatsApp sudah ada.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // --- WHATSAPP TEXT FORMATTER ENGINE ---
  const generateWhatsAppOrderText = (
    orderId: string, 
    custName: string, 
    phone: string, 
    address: string, 
    items: Array<{name: string; variant: string; qty: number; price: number}>, 
    payment: string
  ) => {
    const divider = '==============================';
    const subtotal = items.reduce((acc, curr) => acc + (curr.price * curr.qty), 0);
    const ongkir = 15050; // simulated flat postage fee
    const grandTotal = subtotal + ongkir;

    let itemsStr = '';
    items.forEach((item, idx) => {
      itemsStr += `${idx + 1}. *${item.name}* [${item.variant}]\n   _Qty: ${item.qty} x Rp${item.price.toLocaleString('id-ID')}_\n   _Subtotal: Rp${(item.price * item.qty).toLocaleString('id-ID')}_\n\n`;
    });

    const body = `🛒 *FORM ORDER HASASTORE*\n` +
      `Nomor Invoice: *#${orderId}*\n` +
      `${divider}\n` +
      `👤 *Data Penerima:*\n` +
      `• Nama: ${custName}\n` +
      `• No. WA: ${phone}\n` +
      `• Alamat Kirim: ${address}\n` +
      `${divider}\n` +
      `📦 *Rincian Produk:*\n\n` +
      itemsStr +
      `${divider}\n` +
      `💳 *Metode Pembayaran:*\n` +
      `• Pilihan: *${payment}*\n` +
      `• Status: Belum Verifikasi\n` +
      `${divider}\n` +
      `💵 *Summary Rincian Biaya:*\n` +
      `• Total Belanja: Rp${subtotal.toLocaleString('id-ID')}\n` +
      `• Estimasi Ongkir: Rp${ongkir.toLocaleString('id-ID')}\n` +
      `• *Total Pembayaran: Rp${grandTotal.toLocaleString('id-ID')}*\n\n` +
      `_Harap segera konfirmasi transfer bank / bukti bayar QRIS agar admin dapat memproses pengiriman produk Anda._\n` +
      `Terima kasih sudah berbelanja di *HasaStore*! 🚀`;

    return body;
  };

  // Execute WA checkout simulator action
  const handleExecuteSimulateCheckout = () => {
    const custObj = customers.find(c => c.CustomerID === simCustomer);
    if (!custObj) return;

    const testOrderID = 'ORD-WA-' + Math.floor(Math.random() * 90000 + 10000);
    const waText = generateWhatsAppOrderText(
      testOrderID, 
      custObj.FullName, 
      custObj.WhatsAppNumber, 
      custObj.ShippingAddress + ', ' + custObj.City, 
      simCartList.map(ci => ({ name: ci.name, variant: ci.variant, qty: ci.qty, price: ci.price })),
      simPayment
    );

    // Save order into current mock array
    const totalPrice = simCartList.reduce((acc, ci) => acc + (ci.price * ci.qty), 0) + 15050;
    const totalW = simCartList.reduce((acc, ci) => acc + (ci.weight * ci.qty), 0);
    
    const newOrderRecord: Order = {
      OrderID: testOrderID,
      CustomerID: custObj.CustomerID,
      CustomerName: custObj.FullName,
      WhatsAppNumber: custObj.WhatsAppNumber,
      ShippingAddress: custObj.ShippingAddress + ', ' + custObj.City,
      PaymentMethod: simPayment,
      TotalAmount: totalPrice,
      TotalWeight: totalW,
      OrderStatus: 'pending',
      CreatedAt: new Date().toISOString()
    };

    setOrders([newOrderRecord, ...orders]);

    // Insert order items
    const newItems: OrderItem[] = simCartList.map((item, idx) => ({
      OrderItemID: 'OITEM-WA-' + new Date().getTime() + '-' + idx,
      OrderID: testOrderID,
      SKU: item.sku,
      ProductName: item.name,
      VariantCombination: item.variant,
      Qty: item.qty,
      UnitPrice: item.price,
      Subtotal: item.price * item.qty
    }));

    setOrderItems([...orderItems, ...newItems]);

    // Update customer stats
    setCustomers(customers.map(c => {
      if (c.CustomerID === custObj.CustomerID) {
        return {
          ...c,
          TotalOrders: c.TotalOrders + 1,
          TotalSpend: c.TotalSpend + totalPrice
        };
      }
      return c;
    }));

    // Generate link 
    const encodedText = encodeURIComponent(waText);
    const mockStoreWhatsApp = '628882522777'; // store phone from settings
    const waURL = `https://wa.me/${mockStoreWhatsApp}?text=${encodedText}`;

    // Open link or provide view options
    showToast(`Order WA #${testOrderID} berhasil dibuat secara virtual di order table!`);
    
    // Auto Copy & offer open
    navigator.clipboard.writeText(waText).catch(() => {});
    
    // Render detail modal
    setSelectedOrderID(testOrderID);
    setIsCheckoutSimulatorOpen(false);
  };

  const handleSavePaymentAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payProvider.trim() || !payHolder.trim() || !payNoOrURL.trim()) {
      showToast('Semua kolom form rekening wajib diisi!', 'error');
      return;
    }

    if (editingPaymentAccount) {
      setPaymentAccounts(paymentAccounts.map(p => {
        if (p.MethodID === editingPaymentAccount.MethodID) {
          return {
            ...p,
            Type: payType,
            ProviderName: payProvider,
            AccountHolder: payHolder,
            AccountNumberOrURL: payNoOrURL,
            IsActive: payActive
          };
        }
        return p;
      }));
      showToast(`Metode pembayaran "${payProvider}" berhasil diperbarui.`);
    } else {
      const newPay: PaymentAccount = {
        MethodID: 'PM-' + new Date().getTime(),
        Type: payType,
        ProviderName: payProvider,
        AccountHolder: payHolder,
        AccountNumberOrURL: payNoOrURL,
        IsActive: payActive
      };
      setPaymentAccounts([...paymentAccounts, newPay]);
      showToast(`Metode pembayaran "${payProvider}" sukses ditambahkan ke settings!`);
    }

    setIsPaymentAccountModalOpen(false);
    resetPaymentAccountForm();
  };

  const resetPaymentAccountForm = () => {
    setEditingPaymentAccount(null);
    setPayType('Bank Transfer');
    setPayProvider('');
    setPayHolder('');
    setPayNoOrURL('');
    setPayActive(true);
  };

  const handleEditPaymentAccountClick = (pm: PaymentAccount) => {
    setEditingPaymentAccount(pm);
    setPayType(pm.Type);
    setPayProvider(pm.ProviderName);
    setPayHolder(pm.AccountHolder);
    setPayNoOrURL(pm.AccountNumberOrURL);
    setPayActive(pm.IsActive);
    setIsPaymentAccountModalOpen(true);
  };

  const handleDeletePaymentAccount = (id: string) => {
    setPaymentAccounts(paymentAccounts.filter(p => p.MethodID !== id));
    showToast(`Metode pembayaran berhasil dihapus dari settings.`, 'info');
  };

  const handleTriggerDeletePaymentAccount = (id: string) => {
    const pm = paymentAccounts.find(p => p.MethodID === id);
    const name = pm ? pm.ProviderName : id;
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Metode Pembayaran?',
      message: `Apakah Anda yakin ingin menghapus metode pembayaran "${name}" secara permanen dari pengaturan kasir?`,
      isLoading: false,
      onConfirm: () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        setTimeout(() => {
          setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: () => {}, isLoading: false });
          handleDeletePaymentAccount(id);
        }, 800);
      }
    });
  };

  const togglePaymentMethodStatus = (id: string) => {
    setPaymentAccounts(paymentAccounts.map(pm => {
      if (pm.MethodID === id) {
        const nextState = !pm.IsActive;
        showToast(`Metode pembayaran ${pm.ProviderName} saat ini: ${nextState ? 'AKTIF' : 'NON-AKTIF'}`);
        return { ...pm, IsActive: nextState };
      }
      return pm;
    }));
  };

  const handleTriggerTogglePaymentMethodStatus = (id: string) => {
    const pm = paymentAccounts.find(p => p.MethodID === id);
    if (!pm) return;
    const isActivating = !pm.IsActive;
    
    if (!isActivating) {
      setConfirmModal({
        isOpen: true,
        title: 'Nonaktifkan Metode Pembayaran?',
        message: `Apakah Anda yakin ingin menonaktifkan "${pm.ProviderName}"? Pelanggan tidak akan dapat memilih atau menggunakan opsi pembayaran ini di halaman checkout.`,
        isLoading: false,
        onConfirm: () => {
          setConfirmModal(prev => ({ ...prev, isLoading: true }));
          setTimeout(() => {
            setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: () => {}, isLoading: false });
            togglePaymentMethodStatus(id);
          }, 850);
        }
      });
    } else {
      togglePaymentMethodStatus(id);
    }
  };

  const getOrderStatusBadge = (status: Order['OrderStatus']) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-50 border-amber-250 text-amber-700';
      case 'processing':
        return 'bg-blue-50 border-blue-250 text-blue-700';
      case 'shipped':
        return 'bg-violet-50 border-violet-250 text-violet-700';
      case 'completed':
        return 'bg-emerald-50 border-emerald-250 text-emerald-700';
      case 'cancelled':
        return 'bg-rose-50 border-rose-250 text-rose-700';
      default:
        return 'bg-slate-55 border-slate-205 text-slate-700';
    }
  };

  // Filtered lists
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchText = o.OrderID.toLowerCase().includes(orderQuery.toLowerCase()) || 
                        o.CustomerName.toLowerCase().includes(orderQuery.toLowerCase()) || 
                        o.PaymentMethod.toLowerCase().includes(orderQuery.toLowerCase());
      const matchStatus = orderStatusFilter === 'all' ? true : o.OrderStatus === orderStatusFilter;
      return matchText && matchStatus;
    });
  }, [orders, orderQuery, orderStatusFilter]);

  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      return c.FullName.toLowerCase().includes(customerQuery.toLowerCase()) || 
             c.WhatsAppNumber.includes(customerQuery) || 
             c.City.toLowerCase().includes(customerQuery.toLowerCase()) ||
             (c.Email && c.Email.toLowerCase().includes(customerQuery.toLowerCase()));
    });
  }, [customers, customerQuery]);

  const paginatedCustomers = useMemo(() => {
    if (customerRowsPerPage === 'all') {
      return filteredCustomers;
    }
    const startIndex = (customerPage - 1) * customerRowsPerPage;
    return filteredCustomers.slice(startIndex, startIndex + customerRowsPerPage);
  }, [filteredCustomers, customerPage, customerRowsPerPage]);

  const totalCustomerPages = useMemo(() => {
    if (customerRowsPerPage === 'all') return 1;
    return Math.ceil(filteredCustomers.length / customerRowsPerPage);
  }, [filteredCustomers, customerRowsPerPage]);

  useEffect(() => {
    if (customerPage > totalCustomerPages && totalCustomerPages > 0) {
      setCustomerPage(totalCustomerPages);
    }
  }, [filteredCustomers, customerRowsPerPage, totalCustomerPages, customerPage]);

  return (
    <div className="space-y-6">

      {/* Modern Top Toast Alert */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className={`fixed bottom-6 right-6 z-50 p-4 rounded-xl shadow-lg border text-xs font-bold leading-normal flex items-center gap-2.5 max-w-sm ${
              toast.type === 'success' ? 'bg-emerald-50 border-emerald-250 text-emerald-800' :
              toast.type === 'error' ? 'bg-rose-50 border-rose-250 text-rose-800' :
              'bg-blue-50 border-blue-250 text-blue-800'
            }`}
          >
            <CheckCircle className="w-5 h-5 shrink-0" />
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODULE MAIN HORIZONTAL SUB NAVIGATION */}
      <div className="bg-white border border-slate-205 rounded-xl p-2.5 shadow-3xs flex flex-wrap gap-2">
        <button
          onClick={() => setActiveSubTab('orders')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            activeSubTab === 'orders'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-650 hover:bg-slate-50'
          }`}
        >
          <ShoppingBag className="w-4 h-4" /> Order Management & Checkout WA
        </button>
        <button
          onClick={() => setActiveSubTab('customers')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            activeSubTab === 'customers'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-650 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4 h-4" /> Pelanggan (customers table)
        </button>
        <button
          onClick={() => setActiveSubTab('carts')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            activeSubTab === 'carts'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-650 hover:bg-slate-50'
          }`}
        >
          <ShoppingCart className="w-4 h-4" /> Active Carts Explorer
        </button>
        <button
          onClick={() => setActiveSubTab('payments')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            activeSubTab === 'payments'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-650 hover:bg-slate-50'
          }`}
        >
          <CreditCard className="w-4 h-4" /> Payment Gateways Config
        </button>
      </div>

      {/* SUB-TABS VIEWER */}

      {/* SUB-TAB 1: ORDERS & WA CHECKOUT */}
      {activeSubTab === 'orders' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white border border-slate-205 rounded-2xl p-6 shadow-xs text-slate-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div className="space-y-1">
                <h3 className="text-slate-900 font-bold flex items-center gap-1.5 text-sm md:text-base">
                  <ShoppingBag className="text-indigo-600 w-4.5 h-4.5" /> Log Order Toko (orders & order_items tables)
                </h3>
                <p className="text-xs text-slate-500">
                  Pantau total penjualan masuk, sinkronisasi otomatis status order dari Google Sheets, dan buat order virtual cepat dari WhatsApp.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  onClick={() => setIsCheckoutSimulatorOpen(true)}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                >
                  <MessageSquare className="w-4 h-4" /> WA Checkout Simulator
                </button>
              </div>
            </div>

            {/* ORDER SEARCH BAR & FILTER STATUS */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-5 p-3.5 bg-slate-50 rounded-xl border border-slate-210">
              <div className="sm:col-span-8 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Cari order berdasarkan ID invoice, nama pelanggan, metode bayar..."
                  value={orderQuery}
                  onChange={(e) => setOrderQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-505"
                />
              </div>
              <div className="sm:col-span-4 flex items-center gap-2">
                <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-755 outline-none cursor-pointer"
                >
                  <option value="all">Semua Status</option>
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped (Dikirim)</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {/* ORDERS TABLEGRID */}
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-205">
                      <th className="p-4 text-[10px] uppercase font-bold text-slate-400 text-center w-12">No</th>
                      <th className="p-4 text-[10px] uppercase font-bold text-slate-400">Order ID</th>
                      <th className="p-4 text-[10px] uppercase font-bold text-slate-400">Customer & WA</th>
                      <th className="p-4 text-[10px] uppercase font-bold text-slate-400">Jumlah Bayar</th>
                      <th className="p-4 text-[10px] uppercase font-bold text-slate-400">Metode Bayar</th>
                      <th className="p-4 text-[10px] uppercase font-bold text-slate-400">Pengiriman</th>
                      <th className="p-4 text-[10px] uppercase font-bold text-slate-400">Status</th>
                      <th className="p-4 text-[10px] uppercase font-bold text-slate-400 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredOrders.map((ord, index) => (
                      <tr key={ord.OrderID} className="hover:bg-slate-50/70 transition">
                        {/* NO */}
                        <td className="p-4 text-center font-mono font-bold text-slate-400 text-[10px]">
                          {String(index + 1).padStart(2, '0')}
                        </td>
                        <td className="p-4 text-xs font-mono font-bold text-slate-900">{ord.OrderID}</td>
                        <td className="p-4">
                          <div className="text-xs font-bold text-slate-800">{ord.CustomerName}</div>
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">+{ord.WhatsAppNumber}</div>
                        </td>
                        <td className="p-4">
                          <div className="text-xs font-bold text-indigo-700">Rp{ord.TotalAmount.toLocaleString('id-ID')}</div>
                          <div className="text-[9px] text-slate-400 font-semibold uppercase mt-0.5">{(ord.TotalWeight / 1000).toFixed(2)} KG</div>
                        </td>
                        <td className="p-4 text-xs font-semibold text-slate-600">{ord.PaymentMethod}</td>
                        <td className="p-4 text-[11px] font-medium text-slate-500 max-w-xs truncate" title={ord.ShippingAddress}>
                          {ord.ShippingAddress}
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase border ${getOrderStatusBadge(ord.OrderStatus)}`}>
                            {ord.OrderStatus}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="inline-flex gap-1.5">
                            <button
                              onClick={() => setSelectedOrderID(ord.OrderID)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition text-xs cursor-pointer"
                              title="Lihat Detail Profil & Order History"
                            >
                              <Eye className="w-3.5 h-3.5 text-slate-500" />
                              <span>Lihat</span>
                            </button>
                            <button
                              onClick={() => {
                                setEditingOrderID(ord.OrderID);
                                setOFormCustomerName(ord.CustomerName);
                                setOFormWhatsAppNumber(ord.WhatsAppNumber);
                                setOFormPaymentMethod(ord.PaymentMethod);
                                setOFormShippingAddress(ord.ShippingAddress);
                                setOFormOrderStatus(ord.OrderStatus);
                                setOFormTotalAmount(ord.TotalAmount);
                                setIsOrderModalOpen(true);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg transition text-xs cursor-pointer"
                              title="Ubah Data Order"
                            >
                              <Edit className="w-3.5 h-3.5 text-indigo-600" />
                              <span>Ubah</span>
                            </button>
                            <button
                              onClick={() => handleTriggerDeleteOrder(ord.OrderID)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-lg transition text-xs cursor-pointer"
                              title="Hapus Order"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {filteredOrders.length === 0 && (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-slate-400 space-y-2">
                          <AlertCircle className="w-8 h-8 mx-auto text-slate-300" />
                          <p className="text-xs font-semibold">Belum ada data order yang masuk atau sesuai dengan kriteria.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: CUSTOMER MANAGEMENT */}
      {activeSubTab === 'customers' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white border border-slate-205 rounded-2xl p-6 shadow-xs text-slate-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div className="space-y-1">
                <h3 className="text-slate-900 font-bold flex items-center gap-1.5 text-sm md:text-base">
                  <Users className="text-indigo-600 w-4.5 h-4.5" /> Folder Database Pelanggan (customers table)
                </h3>
                <p className="text-xs text-slate-500">
                  Kelola profil pembeli, log rekap total pembelanjaan, nomor WhatsApp aktif untuk kebutuhan remarketing, dan alamat penerima barang.
                </p>
              </div>

              <button
                onClick={() => { resetCustomerForm(); setIsCustomerModalOpen(true); }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-xs shrink-0"
              >
                <Plus className="w-4 h-4" /> Daftarkan Pelanggan Baru
              </button>
            </div>

            {/* EXPORT / IMPORT DYNAMIC TOOLBAR */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 p-4 bg-indigo-50/40 rounded-xl border border-indigo-100">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] text-indigo-700 font-extrabold uppercase bg-indigo-100/70 border border-indigo-200 px-2.5 py-1.5 rounded-lg tracking-wider">Ekspor Data</span>
                <button
                  onClick={handleExportExcel}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:text-slate-900 transition shadow-3xs cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-650" /> Excel
                </button>
                <button
                  onClick={handleExportCSV}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:text-slate-900 transition shadow-3xs cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-blue-600" /> CSV
                </button>
                <button
                  onClick={handleExportPDF}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:text-slate-900 transition shadow-3xs cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-rose-600" /> PDF / Cetak
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] text-indigo-700 font-extrabold uppercase bg-indigo-100/70 border border-indigo-200 px-2.5 py-1.5 rounded-lg tracking-wider">Impor Data</span>
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor="csv-import-file"
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition shadow-3xs cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" /> Unggah CSV / Excel
                  </label>
                  <input
                    type="file"
                    id="csv-import-file"
                    accept=".csv,.txt,.xls,.xlsx"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                  <button
                    onClick={downloadCSVTemplate}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-705 hover:text-slate-900 transition shadow-3xs cursor-pointer"
                    title="Unduh Template Impor CSV"
                  >
                    <Download className="w-3.5 h-3.5 text-blue-600" />
                    <span>Unduh Template</span>
                  </button>
                </div>
              </div>
            </div>

            {/* HEADER CONTROLS (ROW SELECTOR & SEARCH) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 p-1 bg-white">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-605">
                <span>Tampilkan:</span>
                <select
                  value={customerRowsPerPage}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCustomerRowsPerPage(val === 'all' ? 'all' : parseInt(val));
                    setCustomerPage(1);
                  }}
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-750 outline-none cursor-pointer"
                >
                  <option value={5}>5 Baris</option>
                  <option value={10}>10 Baris</option>
                  <option value={25}>25 Baris</option>
                  <option value={50}>50 Baris</option>
                  <option value="all">Semua</option>
                </select>
                <span className="text-slate-400 font-medium">
                  {filteredCustomers.length > 0 ? (
                    `Menampilkan ${Math.min((customerPage - 1) * (customerRowsPerPage === 'all' ? filteredCustomers.length : customerRowsPerPage) + 1, filteredCustomers.length)} - ${Math.min(customerPage * (customerRowsPerPage === 'all' ? filteredCustomers.length : customerRowsPerPage), filteredCustomers.length)} dari ${filteredCustomers.length} pelanggan`
                  ) : (
                    '0 pelanggan ditemukan'
                  )}
                </span>
              </div>

              {/* SEARCH INPUT */}
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Cari nama, email, kota, WA..."
                  value={customerQuery}
                  onChange={(e) => { setCustomerQuery(e.target.value); setCustomerPage(1); }}
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-505"
                />
              </div>
            </div>

            {/* TABULAR LAYOUT STRUCTURE */}
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-3xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-205">
                      <th className="p-4 text-[10px] uppercase font-bold text-slate-400 text-center w-12">No</th>
                      <th className="p-4 text-[10px] uppercase font-bold text-slate-400">ID & Join Date</th>
                      <th className="p-4 text-[10px] uppercase font-bold text-slate-400">Nama Pelanggan</th>
                      <th className="p-4 text-[10px] uppercase font-bold text-slate-400">Hubungi WA & Email</th>
                      <th className="p-4 text-[10px] uppercase font-bold text-slate-400">Alamat Utama</th>
                      <th className="p-4 text-[10px] uppercase font-bold text-slate-400 text-center">Orders</th>
                      <th className="p-4 text-[10px] uppercase font-bold text-slate-400 text-right">LTV Spend</th>
                      <th className="p-4 text-[10px] uppercase font-bold text-slate-400 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedCustomers.map((cust, index) => {
                      const rowNo = customerRowsPerPage === 'all' ? index + 1 : (customerPage - 1) * customerRowsPerPage + index + 1;
                      return (
                        <tr key={cust.CustomerID} className="hover:bg-slate-50/70 transition group">
                          {/* NO */}
                          <td className="p-4 text-center font-mono font-bold text-slate-400 text-[10px]">
                            {String(rowNo).padStart(2, '0')}
                          </td>
                          <td className="p-4">
                            <span className="text-[10px] font-bold font-mono text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded block w-max">{cust.CustomerID}</span>
                            <span className="text-[10px] text-slate-400 font-semibold block mt-1">{new Date(cust.JoinDate).toLocaleDateString('id-ID')}</span>
                          </td>
                          <td className="p-4">
                            <div className="text-xs font-bold text-slate-900">{cust.FullName}</div>
                            <div className="text-[10px] text-slate-400 font-semibold">{cust.City}</div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-1">
                              <MessageSquare className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                              <span className="text-xs font-mono font-bold text-slate-700">+{cust.WhatsAppNumber}</span>
                            </div>
                            {cust.Email && (
                              <span className="text-[10px] text-slate-450 block truncate max-w-[150px] font-semibold mt-0.5" title={cust.Email}>
                                {cust.Email}
                              </span>
                            )}
                          </td>
                          <td className="p-4 max-w-xs truncate text-[11px] font-medium text-slate-500" title={cust.ShippingAddress}>
                            {cust.ShippingAddress}
                          </td>
                          <td className="p-4 text-center text-xs font-extrabold text-slate-700">
                            {cust.TotalOrders}x
                          </td>
                          <td className="p-4 text-right text-xs font-extrabold text-indigo-700">
                            Rp{cust.TotalSpend.toLocaleString('id-ID')}
                          </td>
                          <td className="p-4 text-right">
                            <div className="inline-flex gap-1.5">
                              <button
                                onClick={() => setSelectedViewCustomer(cust)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition text-xs cursor-pointer"
                                title="Lihat Detail Profil & Order History"
                              >
                                <Eye className="w-3.5 h-3.5 text-slate-500" />
                                <span>Lihat</span>
                              </button>
                              <button
                                onClick={() => handleEditCustomerClick(cust)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg transition text-xs cursor-pointer"
                                title="Ubah Data Profil"
                              >
                                <Edit className="w-3.5 h-3.5 text-indigo-600" />
                                <span>Ubah</span>
                              </button>
                              <button
                                onClick={() => handleTriggerDeleteCustomer(cust.CustomerID)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-lg transition text-xs cursor-pointer"
                                title="Hapus"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                    {paginatedCustomers.length === 0 && (
                      <tr>
                        <td colSpan={8} className="p-12 text-center text-slate-400 space-y-2">
                          <Users className="w-8 h-8 mx-auto text-slate-350" />
                          <p className="text-xs font-bold text-slate-500">Tidak ditemukan data pelanggan yang cocok.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* PAGINATION PANEL */}
              {customerRowsPerPage !== 'all' && totalCustomerPages > 1 && (
                <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
                  <button
                    disabled={customerPage === 1}
                    onClick={() => setCustomerPage(prev => Math.max(prev - 1, 1))}
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 shadow-3xs hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer transition"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" /> Sebelumnya
                  </button>

                  <div className="hidden sm:flex items-center gap-1">
                    {Array.from({ length: totalCustomerPages }).map((_, idx) => {
                      const pageNum = idx + 1;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCustomerPage(pageNum)}
                          className={`w-8 h-8 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                            customerPage === pageNum
                              ? 'bg-indigo-600 text-white shadow-xs'
                              : 'bg-white border border-slate-200 text-slate-650 hover:bg-slate-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <div className="sm:hidden text-xs font-bold text-slate-500">
                    Halaman {customerPage} dari {totalCustomerPages}
                  </div>

                  <button
                    disabled={customerPage === totalCustomerPages}
                    onClick={() => setCustomerPage(prev => Math.min(prev + 1, totalCustomerPages))}
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 shadow-3xs hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer transition"
                  >
                    Selanjutnya <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: CARTS EXPLORER */}
      {activeSubTab === 'carts' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white border border-slate-205 rounded-2xl p-6 shadow-xs text-slate-800">
            <div className="space-y-1 mb-6">
              <h3 className="text-slate-900 font-bold flex items-center gap-1.5 text-sm md:text-base">
                <ShoppingCart className="text-indigo-600 w-4.5 h-4.5 animate-pulse" /> Keranjang Belanja Aktif Pelanggan (cart_items table)
              </h3>
              <p className="text-xs text-slate-500">
                Lacak barang-barang yang dimasukkan oleh calon pembeli ke wishlist / keranjang belanja virtual mereka. Berguna untuk memantau abandon carts dan melakukan follow-up promo khusus jika diperlukan.
              </p>
            </div>

            {/* CART ITEMS MATRIX */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {customers.map((c) => {
                const customerItems = cartItems.filter(item => item.CustomerID === c.CustomerID);
                if (customerItems.length === 0) return null;
                const totalCartVal = customerItems.reduce((acc, curr) => acc + (curr.UnitPrice * curr.Qty), 0);
                
                return (
                  <div key={c.CustomerID} className="border border-slate-200 rounded-xl overflow-hidden bg-white hover:border-slate-350 transition">
                    <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold">PEMILIK KERANJANG</span>
                        <h4 className="text-xs font-extrabold text-slate-800">{c.FullName}</h4>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 font-bold block">POTENSI BELANJA</span>
                        <span className="text-xs font-extrabold text-indigo-700">Rp{totalCartVal.toLocaleString('id-ID')}</span>
                      </div>
                    </div>

                    <div className="p-4 divide-y divide-slate-100">
                      {customerItems.map((ci) => (
                        <div key={ci.CartItemID} className="py-3 flex items-center justify-between gap-3 first:pt-0 last:pb-0">
                          <div>
                            <span className="text-[9px] text-slate-400 font-mono font-bold uppercase tracking-wider">{ci.SKU}</span>
                            <h5 className="text-xs font-bold text-slate-800 leading-tight">{ci.ProductName}</h5>
                            <span className="text-[10px] text-slate-400 font-semibold">Variasi: {ci.VariantCombination}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-extrabold text-slate-700 block">{ci.Qty}x</span>
                            <span className="text-[10px] text-slate-400 font-medium">@ Rp{ci.UnitPrice.toLocaleString('id-ID')}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="p-3 bg-indigo-50/50 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] text-indigo-700 font-bold">WA: +{c.WhatsAppNumber}</span>
                      <button
                        onClick={() => {
                          // Quick trigger checkout simulation
                          setSimCustomer(c.CustomerID);
                          const cartFormat = customerItems.map(item => ({
                            sku: item.SKU,
                            name: item.ProductName,
                            variant: item.VariantCombination,
                            qty: item.Qty,
                            price: item.UnitPrice,
                            weight: item.WeightPerUnit
                          }));
                          setSimCartList(cartFormat);
                          setIsCheckoutSimulatorOpen(true);
                        }}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-extrabold rounded-lg transition shadow-3xs cursor-pointer"
                      >
                        Bantu Checkout Virtual
                      </button>
                    </div>
                  </div>
                );
              })}

              {cartItems.length === 0 || !customers.some(c => cartItems.some(i => i.CustomerID === c.CustomerID)) ? (
                <div className="col-span-full py-12 text-center text-slate-400 space-y-2 border border-dashed border-slate-200 bg-slate-50/50 rounded-xl">
                  <ShoppingCart className="w-8 h-8 mx-auto text-slate-350" />
                  <p className="text-xs font-semibold">Seluruh keranjang pelanggan saat ini kosong (tidak ada abandon carts!).</p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: PAYMENT GATEWAY SEEDERS */}
      {activeSubTab === 'payments' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white border border-slate-205 rounded-2xl p-6 shadow-xs text-slate-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div className="space-y-1">
                <h3 className="text-slate-900 font-bold flex items-center gap-1.5 text-sm md:text-base">
                  <CreditCard className="text-indigo-600 w-4.5 h-4.5" /> Konfigurasi Metode Pembayaran Toko (settings table)
                </h3>
                <p className="text-xs text-slate-500">
                  Daftarkan nomor rekening, URL API QRIS statis atau dinamis, serta akun pembayaran E-Wallet yang muncul di formulir checkout WhatsApp pembeli.
                </p>
              </div>

              <button
                onClick={() => {
                  resetPaymentAccountForm();
                  setIsPaymentAccountModalOpen(true);
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" /> Daftarkan Akun / Rekening Baru
              </button>
            </div>

            {/* PAYMENT METHOD LISTING */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {paymentAccounts.map((pm) => (
                <div 
                  key={pm.MethodID} 
                  className={`border rounded-xl p-4.5 bg-white flex flex-col justify-between transition ${
                    pm.IsActive 
                      ? 'border-indigo-100 bg-white shadow-3xs' 
                      : 'border-slate-200 bg-slate-55'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[9px] text-slate-650 font-bold tracking-wide uppercase">{pm.Type}</span>
                      
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-extrabold ${pm.IsActive ? 'text-emerald-600' : 'text-amber-600 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-150'}`}>
                          {pm.IsActive ? 'AKTIF DI FORM' : 'DRAFT'}
                        </span>
                        <button
                          onClick={() => handleTriggerTogglePaymentMethodStatus(pm.MethodID)}
                          className={`w-9 h-5 rounded-full p-0.5 transition cursor-pointer ${pm.IsActive ? 'bg-indigo-600' : 'bg-slate-300'}`}
                        >
                          <div className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition duration-200 ${pm.IsActive ? 'translate-x-4' : 'translate-x-0'}`} />
                        </button>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-slate-900 font-bold text-xs md:text-sm">{pm.ProviderName}</h4>
                      <p className="text-[11px] text-slate-550 font-medium">Atas Nama: {pm.AccountHolder}</p>
                    </div>

                    {pm.Type === 'QRIS' ? (
                      <div className="p-3 bg-white border border-slate-200 rounded-lg flex gap-3 items-center">
                        <div className="w-12 h-12 bg-white rounded border border-slate-200 p-1 flex items-center justify-center shrink-0 shadow-3xs">
                          <QrCode className="w-10 h-10 text-indigo-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">QRIS IMAGE DEEP LINK</span>
                          <span className="text-[10px] text-slate-650 font-mono block truncate font-medium">{pm.AccountNumberOrURL}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 bg-white border border-slate-200 rounded-lg flex items-center justify-between gap-3">
                        <div>
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">NOMOR / DETAIL</span>
                          <span className="text-xs font-mono font-bold text-slate-700 block">{pm.AccountNumberOrURL}</span>
                        </div>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(pm.AccountNumberOrURL);
                            showToast(`Copied: ${pm.AccountNumberOrURL}`);
                          }}
                          className="p-1.5 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-800 transition cursor-pointer"
                          title="Salin Nomor"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Action row footer for edit and delete */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2 shrink-0">
                    <button
                      onClick={() => handleEditPaymentAccountClick(pm)}
                      className="px-2.5 py-1.5 text-[11px] font-bold text-slate-650 hover:text-indigo-600 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-150 rounded-lg flex items-center gap-1 transition cursor-pointer shadow-3xs"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      Ubah
                    </button>
                    <button
                      onClick={() => handleTriggerDeletePaymentAccount(pm.MethodID)}
                      className="px-2.5 py-1.5 text-[11px] font-bold text-rose-600 hover:bg-rose-50 border border-rose-100 rounded-lg flex items-center gap-1 transition cursor-pointer shadow-3xs"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- FLOATING OVERLAYS MODALS --- */}

      {/* MODAL ORDER DETAIL VIEWER */}
      <AnimatePresence>
        {selectedOrderID && orderDetails && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl w-full max-w-xl shadow-2xl flex flex-col overflow-hidden max-h-[90vh]"
            >
              <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                <div>
                  <span className="text-[9px] font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded uppercase">Invoice #{orderDetails.OrderID}</span>
                  <p className="text-[10px] text-slate-450 mt-1 font-semibold">{new Date(orderDetails.CreatedAt).toLocaleString('id-ID')}</p>
                </div>
                <button 
                  onClick={() => setSelectedOrderID(null)} 
                  className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-450 cursor-pointer transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="overflow-y-auto p-6 space-y-5 flex-1 text-slate-755">
                
                {/* Shipping & Payment summary */}
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Penerima</span>
                    <strong className="text-slate-800">{orderDetails.CustomerName}</strong>
                    <p className="text-[11px] text-slate-500 font-mono">+{orderDetails.WhatsAppNumber}</p>
                  </div>
                  <div className="space-y-1 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Metode Pembayaran</span>
                    <strong className="text-slate-850">{orderDetails.PaymentMethod}</strong>
                    <span className={`inline-block px-1.5 py-0.5 rounded-[3px] text-[8px] font-bold uppercase ${getOrderStatusBadge(orderDetails.OrderStatus)} mt-1`}>
                      {orderDetails.OrderStatus}
                    </span>
                  </div>
                </div>

                {/* Shipping Address */}
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-rose-500" /> ALAMAT KIRIM UTAMA (Google Sheets Format)
                  </span>
                  <p className="text-slate-700 font-medium leading-relaxed">{orderDetails.ShippingAddress}</p>
                </div>

                {/* Items grid info */}
                <div className="space-y-2">
                  <h5 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Rincian Belanjaan Produk</h5>
                  <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden bg-white">
                    {orderDetails.items.map((item) => (
                      <div key={item.OrderItemID} className="p-3.5 flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <span className="text-[9px] font-mono text-slate-400 font-bold bg-slate-50 border border-slate-200 px-1 py-0.5 rounded">{item.SKU}</span>
                          <h6 className="text-xs font-extrabold text-slate-800 mt-1 leading-tight">{item.ProductName}</h6>
                          <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Varian: {item.VariantCombination}</p>
                        </div>
                        <div className="text-right whitespace-nowrap shrink-0">
                          <span className="text-xs font-bold text-slate-800 block">{item.Qty} x Rp{item.UnitPrice.toLocaleString('id-ID')}</span>
                          <span className="text-xs font-extrabold text-indigo-700 block mt-0.5">Rp{item.Subtotal.toLocaleString('id-ID')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Money calculations footer model */}
                <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl space-y-2 text-xs">
                  <div className="flex justify-between items-center text-slate-650">
                    <span>Subtotal Belanja:</span>
                    <span className="font-semibold">Rp{(orderDetails.TotalAmount - 15050).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-650">
                    <span>Ongkir Ekspedisi Flat:</span>
                    <span className="font-semibold">Rp15.050</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-650">
                    <span>Estimasi Berat Paket:</span>
                    <span className="font-semibold font-mono">{(orderDetails.TotalWeight / 1000).toFixed(2)} KG</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-900 border-t border-indigo-200 pt-2 text-sm">
                    <strong className="font-bold">Total Transfer WA:</strong>
                    <strong className="font-extrabold text-indigo-700">Rp{orderDetails.TotalAmount.toLocaleString('id-ID')}</strong>
                  </div>
                </div>

                {/* WHATSAPP RAW TEXT COPY PANEL */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">FORMAT EXPORT CHAT WHATSAPP</span>
                  <div className="p-3.5 bg-slate-950 text-emerald-400 border border-slate-800 font-mono text-[10px] whitespace-pre-wrap rounded-xl max-h-48 overflow-y-auto leading-relaxed">
                    {generateWhatsAppOrderText(
                      orderDetails.OrderID,
                      orderDetails.CustomerName,
                      orderDetails.WhatsAppNumber,
                      orderDetails.ShippingAddress,
                      orderDetails.items.map(i => ({ name: i.ProductName, variant: i.VariantCombination, qty: i.Qty, price: i.UnitPrice })),
                      orderDetails.PaymentMethod
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        const rawText = generateWhatsAppOrderText(
                          orderDetails.OrderID,
                          orderDetails.CustomerName,
                          orderDetails.WhatsAppNumber,
                          orderDetails.ShippingAddress,
                          orderDetails.items.map(i => ({ name: i.ProductName, variant: i.VariantCombination, qty: i.Qty, price: i.UnitPrice })),
                          orderDetails.PaymentMethod
                        );
                        navigator.clipboard.writeText(rawText);
                        showToast('Berhasil disalin ke clipboard!');
                      }}
                      className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-850 text-white text-[11px] font-bold rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" /> Salin Template Pesanan
                    </button>
                    
                    <button
                      onClick={() => {
                        const rawText = generateWhatsAppOrderText(
                          orderDetails.OrderID,
                          orderDetails.CustomerName,
                          orderDetails.WhatsAppNumber,
                          orderDetails.ShippingAddress,
                          orderDetails.items.map(i => ({ name: i.ProductName, variant: i.VariantCombination, qty: i.Qty, price: i.UnitPrice })),
                          orderDetails.PaymentMethod
                        );
                        window.open(`https://wa.me/${orderDetails.WhatsAppNumber}?text=${encodeURIComponent(rawText)}`, '_blank');
                      }}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Kirim Manual Chat WA
                    </button>
                  </div>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL VIEW CUSTOMER DETAIL */}
      <AnimatePresence>
        {selectedViewCustomer && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-55 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl w-full max-w-lg shadow-2xl flex flex-col overflow-hidden max-h-[90vh]"
            >
              <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                <div>
                  <span className="text-[9px] font-mono font-bold text-indigo-755 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded uppercase block w-max">Profil Pelanggan: {selectedViewCustomer.CustomerID}</span>
                  <h4 className="text-slate-900 font-bold text-sm md:text-base mt-2">{selectedViewCustomer.FullName}</h4>
                </div>
                <button 
                  onClick={() => setSelectedViewCustomer(null)} 
                  className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-450 cursor-pointer transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="overflow-y-auto p-6 space-y-5 flex-1 text-slate-700 text-xs">
                {/* Details layout */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">ID & TANGGAL DAFTAR</span>
                    <strong className="text-slate-800 font-bold block">{selectedViewCustomer.CustomerID}</strong>
                    <p className="text-slate-500 font-medium">{new Date(selectedViewCustomer.JoinDate).toLocaleDateString('id-ID')}</p>
                  </div>
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">KONTAK AKTIF</span>
                    <strong className="text-slate-800 font-bold block">+{selectedViewCustomer.WhatsAppNumber}</strong>
                    <p className="text-slate-500 font-medium truncate">{selectedViewCustomer.Email || 'Tidak ada email'}</p>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-rose-500" /> ALAMAT PENGIRIMAN UTAMA
                  </span>
                  <p className="text-slate-700 font-semibold leading-relaxed">{selectedViewCustomer.ShippingAddress}, {selectedViewCustomer.City}</p>
                </div>

                {/* Loyalty and total spend */}
                <div className="grid grid-cols-2 gap-4 p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl text-center">
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block font-bold">TOTAL PEMBELANJAAN (LTV)</span>
                    <strong className="text-indigo-700 text-sm md:text-base font-extrabold block mt-0.5">Rp{selectedViewCustomer.TotalSpend.toLocaleString('id-ID')}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block font-bold">FREKUENSI TRANSAKSI</span>
                    <strong className="text-slate-800 text-sm md:text-base font-extrabold block mt-0.5">{selectedViewCustomer.TotalOrders}x Order</strong>
                  </div>
                </div>

                {/* HISTORI TRANSAKSI PRODUK */}
                <div className="space-y-2">
                  <h5 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block border-b border-slate-100 pb-1.5">Riwayat Order (Histori Google Sheets)</h5>
                  <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                    {orders.filter(o => o.CustomerID === selectedViewCustomer.CustomerID).map(ord => (
                      <div key={ord.OrderID} className="p-3 border border-slate-200 rounded-xl flex items-center justify-between gap-3 text-xs bg-white hover:border-indigo-200 transition">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-slate-900">{ord.OrderID}</span>
                            <span className={`px-1.5 py-0.5 rounded-[3px] text-[8px] font-extrabold uppercase border ${getOrderStatusBadge(ord.OrderStatus)}`}>{ord.OrderStatus}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 mt-0.5 block">{new Date(ord.CreatedAt).toLocaleDateString('id-ID')}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-indigo-700 text-xs block">Rp{ord.TotalAmount.toLocaleString('id-ID')}</span>
                          <span className="text-[10px] text-slate-450 block font-semibold">{ord.PaymentMethod}</span>
                        </div>
                      </div>
                    ))}

                    {orders.filter(o => o.CustomerID === selectedViewCustomer.CustomerID).length === 0 && (
                      <p className="text-[11px] text-slate-450 italic py-4 text-center">Belum ada riwayat transaksi tercantum untuk pelanggan ini.</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center gap-3">
                <button
                  onClick={() => {
                    window.open(`https://wa.me/${selectedViewCustomer.WhatsAppNumber}`, '_blank');
                  }}
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer text-xs"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> Kirim Chat WA
                </button>
                <button
                  onClick={() => {
                    handleEditCustomerClick(selectedViewCustomer);
                    setSelectedViewCustomer(null);
                  }}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition cursor-pointer"
                >
                  Edit Profil
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL CUSTOMER REGISTER / EDITOR */}
      <AnimatePresence>
        {isCustomerModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl w-full max-w-md shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="p-5 border-b border-slate-200 flex items-center justify-between">
                <h4 className="text-slate-930 font-bold text-xs md:text-sm">
                  {editingCustomer ? 'Edit Data Pelanggan' : 'Daftarkan Pelanggan Baru (Sheet Database)'}
                </h4>
                <button onClick={() => { setIsCustomerModalOpen(false); resetCustomerForm(); }} className="p-1 hover:bg-slate-100 rounded text-slate-400 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveCustomer} className="p-6 space-y-4 text-xs font-semibold">
                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-400">Nama Lengkap Costumer</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Siti Aisyah"
                    value={cFormName}
                    onChange={(e) => setCFormName(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-400">Nomor WhatsApp Aktif (Format Internasional)</label>
                  <input
                    type="text"
                    required
                    placeholder="Wajib mulai: 628..."
                    value={cFormPhone}
                    onChange={(e) => setCFormPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-400">Email Utama (Opsional)</label>
                  <input
                    type="email"
                    placeholder="siti@example.com"
                    value={cFormEmail}
                    onChange={(e) => setCFormEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2 space-y-1">
                    <label className="block text-[10px] uppercase font-bold text-slate-400">Alamat Lengkap Pengiriman</label>
                    <textarea
                      rows={2}
                      required
                      placeholder="Jalan, RT/RW, Dusun, Kecamatan"
                      value={cFormAddress}
                      onChange={(e) => setCFormAddress(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs leading-normal"
                    />
                  </div>
                  <div className="col-span-2 space-y-1">
                    <label className="block text-[10px] uppercase font-bold text-slate-400">Kabupaten / Kota</label>
                    <input
                      type="text"
                      required
                      placeholder="Sleman, Yogyakarta, Bandung"
                      value={cFormCity}
                      onChange={(e) => setCFormCity(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  {editingCustomer ? 'Simpan Pembaruan Pelanggan' : 'Daftarkan Pelanggan Baru'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL ORDER EDITOR */}
      <AnimatePresence>
        {isOrderModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl w-full max-w-md shadow-2xl flex flex-col overflow-hidden text-slate-800"
            >
              <div className="p-5 border-b border-slate-200 flex items-center justify-between">
                <h4 className="text-slate-900 font-bold text-xs md:text-sm">
                  Ubah Data Order Log (#{editingOrderID})
                </h4>
                <button 
                  type="button"
                  onClick={() => { setIsOrderModalOpen(false); setEditingOrderID(null); }} 
                  className="p-1 hover:bg-slate-100 rounded text-slate-400 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveOrder} className="p-6 space-y-4 text-xs font-semibold">
                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-400">Nama Pelanggan</label>
                  <input
                    type="text"
                    required
                    value={oFormCustomerName}
                    onChange={(e) => setOFormCustomerName(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-400">Hubungi WhatsApp (628...)</label>
                  <input
                    type="text"
                    required
                    value={oFormWhatsAppNumber}
                    onChange={(e) => setOFormWhatsAppNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[10px] uppercase font-bold text-slate-400">Jumlah Bayar (Rp)</label>
                    <input
                      type="number"
                      required
                      value={oFormTotalAmount}
                      onChange={(e) => setOFormTotalAmount(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] uppercase font-bold text-slate-400">Metode Pembayaran</label>
                    <input
                      type="text"
                      required
                      value={oFormPaymentMethod}
                      onChange={(e) => setOFormPaymentMethod(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-400">Alamat Lengkap Pengiriman</label>
                  <textarea
                    rows={2}
                    required
                    value={oFormShippingAddress}
                    onChange={(e) => setOFormShippingAddress(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs leading-normal font-sans"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-400">Status Transaksi Toko</label>
                  <select
                    value={oFormOrderStatus}
                    onChange={(e) => setOFormOrderStatus(e.target.value as any)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs cursor-pointer outline-none"
                  >
                    <option value="pending">Pending (Menunggu Bayar)</option>
                    <option value="processing">Processing (Sedang Dikemas/Proses)</option>
                    <option value="shipped">Shipped (Dalam Pengiriman Kurir)</option>
                    <option value="completed">Completed (Selesai)</option>
                    <option value="cancelled">Cancelled (Batal)</option>
                  </select>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition cursor-pointer shadow-3xs"
                  >
                    Simpan Perubahan Order
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL PAYMENT METHOD ACCOUNT MODIFICATION */}
      <AnimatePresence>
        {isPaymentAccountModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl w-full max-w-md shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="p-5 border-b border-slate-200 flex items-center justify-between">
                <h4 className="text-slate-930 font-bold text-xs md:text-sm">
                  {editingPaymentAccount ? 'Ubah Akun / Rekening Pembayaran' : 'Daftarkan Rekening / QRIS Baru'}
                </h4>
                <button onClick={() => setIsPaymentAccountModalOpen(false)} className="p-1 hover:bg-slate-100 rounded text-slate-400 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSavePaymentAccount} className="p-6 space-y-4 text-xs font-semibold">
                
                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-400">Tipe Metode Pembayaran</label>
                  <select
                    value={payType}
                    onChange={(e) => setPayType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs cursor-pointer outline-none"
                  >
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="QRIS">QRIS Code</option>
                    <option value="E-Wallet">E-Wallet (Gopay / ShopeePay / OVO)</option>
                    <option value="Cash on Delivery">COD (Cash on Delivery)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-400">Nama Provider Rekening</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Bank Central Asia (BCA) / Mandiri"
                    value={payProvider}
                    onChange={(e) => setPayProvider(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-400">Nama Pemilik Akun / Rekening</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: PT. HASA DIGITAL GRUP"
                    value={payHolder}
                    onChange={(e) => setPayHolder(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-400">Nomor Rekening atau URL Gambar QRIS / E-Wallet</label>
                  <input
                    type="text"
                    required
                    placeholder="Isi nomor rekening atau URL gambar QRIS"
                    value={payNoOrURL}
                    onChange={(e) => setPayNoOrURL(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="payActiveBox"
                    checked={payActive}
                    onChange={(e) => setPayActive(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 cursor-pointer"
                  />
                  <label htmlFor="payActiveBox" className="text-xs text-slate-600 font-bold cursor-pointer">Aktifkan langsung sebagai pilihan bayar di form checkout pembeli</label>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  {editingPaymentAccount ? 'Simpan Pembaruan Rekening' : 'Daftarkan & Simpan di Database'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL WHATSAPP CHECKOUT SIMULATOR DOCK */}
      <AnimatePresence>
        {isCheckoutSimulatorOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl w-full max-w-xl shadow-2xl flex flex-col overflow-hidden max-h-[90vh]"
            >
              <div className="p-5 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="text-slate-930 font-bold text-xs md:text-sm">Simulasi Mandiri WhatsApp Order & Checkout</h4>
                  <p className="text-[10px] text-slate-450 mt-0.5">Uji performa penghitungan berat, flat ongkir, serta penyusunan pesan WhatsApp dari CMS.</p>
                </div>
                <button onClick={() => setIsCheckoutSimulatorOpen(false)} className="p-1 hover:bg-slate-100 rounded text-slate-400 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-4 overflow-y-auto flex-1 text-xs text-slate-755 font-semibold">
                
                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-400">Pilih Pelanggan Pemesan (rekap profile info)</label>
                  <select
                    value={simCustomer}
                    onChange={(e) => setSimCustomer(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg cursor-pointer text-slate-700 outline-none text-xs"
                  >
                    {customers.map(c => (
                      <option key={c.CustomerID} value={c.CustomerID}>{c.FullName} ({c.City} - +{c.WhatsAppNumber})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-400">Pilihan Pembayaran</label>
                  <select
                    value={simPayment}
                    onChange={(e) => setSimPayment(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg cursor-pointer text-slate-700 outline-none text-xs"
                  >
                    {paymentAccounts.filter(p => p.IsActive).map(p => (
                      <option key={p.MethodID} value={`${p.Type} - ${p.ProviderName}`}>{p.Type} ({p.ProviderName})</option>
                    ))}
                  </select>
                </div>

                {/* Simulated Carts inside Checkout panel */}
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Simulasi Isi Keranjang Belanja</span>
                  <div className="border border-slate-225 rounded-xl divide-y divide-slate-100 overflow-hidden bg-slate-50">
                    {simCartList.map((item, idx) => (
                      <div key={idx} className="p-3.5 flex justify-between items-center bg-white">
                        <div className="min-w-0 flex-1">
                          <h6 className="text-xs font-bold text-slate-800 leading-tight">{item.name}</h6>
                          <div className="text-[10px] text-slate-400 font-semibold mt-0.5">Varian: {item.variant} | SKU: {item.sku}</div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="flex items-center border border-slate-200 bg-white rounded-lg">
                            <button
                              type="button"
                              onClick={() => {
                                if (item.qty <= 1) return;
                                const copy = [...simCartList];
                                copy[idx].qty -= 1;
                                setSimCartList(copy);
                              }}
                              className="px-2 py-1 hover:bg-slate-50 text-slate-600 font-bold"
                            >
                              -
                            </button>
                            <span className="px-2.5 text-xs text-slate-850 font-bold">{item.qty}</span>
                            <button
                              type="button"
                              onClick={() => {
                                const copy = [...simCartList];
                                copy[idx].qty += 1;
                                setSimCartList(copy);
                              }}
                              className="px-2 py-1 hover:bg-slate-50 text-slate-600 font-bold"
                            >
                              +
                            </button>
                          </div>

                          <div className="text-right whitespace-nowrap">
                            <span className="text-xs font-extrabold text-indigo-700 block">Rp{(item.price * item.qty).toLocaleString('id-ID')}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Subtotal preview checkout */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 font-bold">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal:</span>
                    <span>Rp{simCartList.reduce((acc, ci) => acc + (ci.price * ci.qty), 0).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Estimasi Ongkos Kirim Flat:</span>
                    <span>Rp15.050</span>
                  </div>
                  <div className="flex justify-between text-indigo-800 text-sm border-t border-slate-200 pt-2 font-extrabold">
                    <span>Total Pembayaran:</span>
                    <span>Rp{(simCartList.reduce((acc, ci) => acc + (ci.price * ci.qty), 0) + 15050).toLocaleString('id-ID')}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCheckoutSimulatorOpen(false)}
                    className="flex-1 py-3 bg-white hover:bg-slate-50 border border-slate-200 font-bold text-slate-500 rounded-xl"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleExecuteSimulateCheckout}
                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Check className="w-4 h-4" /> Proses order & Copy Text
                  </button>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CONFIRMATION MODAL POPUP */}
      <AnimatePresence>
        {confirmModal.isOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-2xl shadow-xl border border-slate-200 overflow-hidden text-slate-800"
            >
              <div className="p-5 flex flex-col items-center text-center space-y-4">
                <div className="w-12 h-12 bg-amber-50 text-amber-600 border border-amber-200 p-2 rounded-full flex items-center justify-center animate-bounce">
                  <AlertTriangle className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-slate-900 font-bold text-xs md:text-sm">{confirmModal.title}</h4>
                  <p className="text-slate-500 font-semibold text-[11px] leading-relaxed mt-2">
                    {confirmModal.message}
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={confirmModal.isLoading}
                  onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-705 border border-slate-250 font-bold text-xs rounded-xl cursor-pointer transition disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={confirmModal.isLoading}
                  onClick={confirmModal.onConfirm}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl cursor-pointer transition shadow-2xs flex items-center gap-1.5 disabled:opacity-70"
                >
                  {confirmModal.isLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                      <span>Sedang Proses...</span>
                    </>
                  ) : (
                    <span>Ya, Lanjutkan</span>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
