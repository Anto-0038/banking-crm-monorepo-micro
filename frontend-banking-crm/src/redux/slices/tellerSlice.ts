import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

// Mengambil URL dari Environment Variable Vercel, jika tidak ada baru fallback ke localhost
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const API_URL = `${BASE_URL}/transaksi`;

// --- THUNKS UNTUK 5 FITUR ---
export const cekSaldo = createAsyncThunk(
  'teller/cekSaldo',
  async (norek: number, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${API_URL}/cek-saldo/${norek}`);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Gagal cek saldo');
    }
  },
);

export const setorTunai = createAsyncThunk(
  'teller/setorTunai',
  async (
    data: { norek: number; jumlah: number; userId: number },
    { rejectWithValue },
  ) => {
    try {
      const res = await axios.post(`${API_URL}/setor`, data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || 'Gagal setor tunai',
      );
    }
  },
);

export const tarikTunai = createAsyncThunk(
  'teller/tarikTunai',
  async (
    data: { norek: number; jumlah: number; userId: number },
    { rejectWithValue },
  ) => {
    try {
      const res = await axios.post(`${API_URL}/tarik`, data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || 'Gagal tarik tunai',
      );
    }
  },
);

export const transferBank = createAsyncThunk(
  'teller/transferBank',
  async (
    data: {
      norekPengirim: number;
      norekTujuan: number;
      jumlah: number;
      userId: number;
    },
    { rejectWithValue },
  ) => {
    try {
      const res = await axios.post(`${API_URL}/transfer`, data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Gagal transfer');
    }
  },
);

//4. data dari form yang diketik di UI akan masuk ke fungsi pembayaran telepon berikut
export const bayarTelepon = createAsyncThunk(
  'teller/bayarTelepon',
  //data tersebut dikirim sebagai parameter input bernama data yang diterima oleh createAsyncThunk
  async (
    data: { norek: number; noTelp: string; userId: number },
    { rejectWithValue },
  ) => {
    try {
      //5. kemudian ditembakan oleh axios menuju backend controller.
      const res = await axios.post(`${API_URL}/bayar-telepon`, data);
      // Menerima hasil dan meneruskan data dari Controller, Data dari res.data akan otomatis dibungkus oleh Redux menjadi objek bernama action.payload [Se]. Data ini langsung lari ke blok kode .addMatcher sukses
      return res.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || 'Gagal bayar tagihan',
      );
    }
  },
);

// --- INITIAL STATE ---
const initialState = {
  loading: false,
  activeMenu: 'CEK_SALDO' as
    | 'CEK_SALDO'
    | 'SETOR'
    | 'TARIK'
    | 'TRANSFER'
    | 'TELEPON',
  dataResult: null as any,
  error: null as string | null,
  isFormDisabled: false,
};

const tellerSlice = createSlice({
  name: 'teller',
  initialState,
  //2.1 code yang terpicu saat handleMenuChange di page terisi tulisan 'TELEPON'. Baris ini bertugas mengubah status menu aktif di Redux menjadi TELEPON, sehingga warna tombol di layar otomatis berubah menjadi biru dan form input telepon akan muncul-->2.2
  reducers: {
    // Redux Toolkit otomatis menyimpulkan jenis payload pada reducer biasa,
    // namun menambahkan anotasi eksplisit memastikan akurasi data
    changeMenu: (state, action: PayloadAction<any>) => {
      state.activeMenu = action.payload;
      //Membersihkan atau menghapus data hasil transaksi dari menu sebelumnya (misalnya data sisa saldo dari nasabah sebelumya) agar tidak mengacaukan tampilan menu baru.
      state.dataResult = null;
      //Menghapus atau me-reset pesan kesalahan (error) yang mungkin muncul di menu sebelumnya, sehingga menu telepon dimulai dengan kondisi bersih tanpa peringatan merah.
      state.error = null;
      //Memastikan bahwa formulir input pada menu yang baru terbuka dalam keadaan aktif (tidak terkunci) dan siap diketik oleh teller.
      state.isFormDisabled = false;
    },
    resetForm: (state) => {
      state.dataResult = null;
      state.error = null;
      state.isFormDisabled = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // Penanganan Global Loading & Error
      .addMatcher(
        (action) => action.type.endsWith('/pending'),
        (state) => {
          state.loading = true;
          state.error = null;
        },
      )
      // Perbaikan Baris 142: Memberikan tipe data PayloadAction<string> pada parameter action
      .addMatcher(
        (action) => action.type.endsWith('/rejected'),
        (state, action: PayloadAction<string>) => {
          state.loading = false;
          state.error = action.payload || 'Terjadi kesalahan sistem';
        },
      )
      // 11. Blok kode .addMatcher di dalam file tellerSlice.ts ini yang bertugas menerima dan menangkap data lemparan dari controller backend [Se]. Penanganan Sukses Spesifik
      // Perbaikan Baris 150: Memberikan tipe data PayloadAction<any> pada parameter action
      .addMatcher(
        (action) => action.type.endsWith('/fulfilled'),
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.dataResult = action.payload; // data res.data masuk ke sini dan diteruskan ke UI --> 12.
          // Otomatis kunci form jika bukan menu Cek Saldo biasa
          if (state.activeMenu !== 'CEK_SALDO') {
            state.isFormDisabled = true;
          }
        },
      );
  },
});

export const { changeMenu, resetForm } = tellerSlice.actions;
export default tellerSlice.reducer;
