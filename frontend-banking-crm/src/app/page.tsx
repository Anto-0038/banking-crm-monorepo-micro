'use client';
import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/redux/store';

import {
  changeMenu,
  resetForm,
  cekSaldo,
  setorTunai,
  tarikTunai,
  transferBank,
  bayarTelepon,
} from '@/redux/slices/tellerSlice';

//fungsi tampilan utama
export default function DashboardTeller() {
  const dispatch = useAppDispatch();

  //fitur dalam JavaScript (dan TypeScript) yang digunakan untuk "membongkar" atau mengambil nilai dari dalam Array atau Object, lalu menyimpannya ke dalam variabel baru secara instan dan ringkas.
  const { activeMenu, loading, dataResult, error, isFormDisabled } =
    useAppSelector((state) => state.teller);

  // membuat variabel penampung data sementara (local state) yang diinput oleh pengguna di dalam form formulir React.
  const [norek, setNorek] = useState('');
  const [norekTujuan, setNorekTujuan] = useState('');
  const [nominal, setNominal] = useState('');
  const [noTelp, setNoTelp] = useState('');

  // 1. Blok fungsi handleMenuChange tersebut bertujuan untuk mengubah menu aktif sekaligus membersihkan (reset) seluruh isi formulir input data secara otomatis.
  const handleMenuChange = (menu: typeof activeMenu) => {
    dispatch(changeMenu(menu));
    setNorek('');
    setNorekTujuan('');
    setNominal('');
    setNoTelp('');
  };

  // berfungsi untuk memproses data formulir saat pengguna menekan tombol "Kirim" (Submit) dan mengarahkan aksi transaksi berdasarkan menu yang sedang aktif.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!norek.trim()) return;

    //Menyiapkan data rekening dan ID user.
    const baseData = { norek: Number(norek), userId: 1 };

    // ini untuk aksi saat button diklik ya
    switch (activeMenu) {
      case 'CEK_SALDO':
        dispatch(cekSaldo(Number(norek)));
        break;
      case 'SETOR':
        dispatch(setorTunai({ ...baseData, jumlah: Number(nominal) }));
        break;
      case 'TARIK':
        dispatch(tarikTunai({ ...baseData, jumlah: Number(nominal) }));
        break;
      case 'TRANSFER':
        dispatch(
          transferBank({
            norekPengirim: Number(norek),
            norekTujuan: Number(norekTujuan),
            jumlah: Number(nominal),
            userId: 1,
          }),
        );
        break;
      //3. saat handleSubmit mendeteksi case 'TELEPON', maka lanjut ke slice
      case 'TELEPON':
        dispatch(bayarTelepon({ ...baseData, noTelp }));
        break;
    }
  };

  const handleClear = () => {
    setNorek('');
    setNorekTujuan('');
    setNominal('');
    setNoTelp('');
    dispatch(resetForm());
  };

  const formatIDR = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    })
      .format(val)
      .replace('Rp', 'IDR');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-800 text-center mb-8">
        Sistem Operasional Layanan Teller
      </h1>

      {/* 1. BARIS ATAS: Navigasi Tab Menu Fitur */}
      <div className="flex flex-wrap justify-center gap-2 mb-8 bg-white p-3 rounded-lg shadow-sm border border-gray-200">
        {['CEK_SALDO', 'SETOR', 'TARIK', 'TRANSFER', 'TELEPON'].map((m) => (
          <button
            key={m}
            onClick={() => handleMenuChange(m as any)}
            className={`px-4 py-2 text-xs font-bold rounded transition-colors ${activeMenu === m ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {m.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* LAYOUT SIDE-BY-SIDE: Kiri Form, Kanan Struk */}
      <div className="flex flex-col md:flex-row gap-6 justify-center items-start">
        {/* 2. SISI KIRI: Blok Formulir Input Dinamis */}
        <div className="w-full md:w-[500px] border-2 border-gray-600 rounded-lg p-6 bg-white min-h-[300px] flex flex-col justify-between">
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="text-md font-bold text-gray-700 border-b pb-2 mb-4">
              {activeMenu.replace('_', ' ')} FORM
            </h2>

            {/* Input Rekening Utama (Ada di semua fitur) */}
            <div className="flex items-center justify-between gap-4">
              <label className="text-sm font-medium text-gray-700">
                Nomor Rekening Anda :
              </label>
              <input
                type="text"
                value={norek}
                onChange={(e) => setNorek(e.target.value)}
                disabled={isFormDisabled}
                placeholder="00001"
                required
                className={`border-2 border-gray-600 rounded px-3 py-1 w-44 text-sm text-center font-semibold ${isFormDisabled ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white'}`}
              />
            </div>

            {/* Input Tambahan Fitur TRANSFER */}
            {activeMenu === 'TRANSFER' && (
              <div className="flex items-center justify-between gap-4">
                <label className="text-sm font-medium text-gray-700">
                  Rekening Tujuan :
                </label>
                <input
                  type="text"
                  value={norekTujuan}
                  onChange={(e) => setNorekTujuan(e.target.value)}
                  disabled={isFormDisabled}
                  placeholder="00002"
                  required
                  className={`border-2 border-gray-600 rounded px-3 py-1 w-44 text-sm text-center font-semibold ${isFormDisabled ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white'}`}
                />
              </div>
            )}

            {/*2.2 code selanjutnya yang terpicu. Form untuk Fitur TAGIHAN TELEPON */}
            {activeMenu === 'TELEPON' && (
              <div className="flex items-center justify-between gap-4">
                <label className="text-sm font-medium text-gray-700">
                  Nomor Telepon :
                </label>
                <input
                  type="text"
                  value={noTelp}
                  onChange={(e) => setNoTelp(e.target.value)}
                  disabled={isFormDisabled}
                  placeholder="085123456"
                  required
                  className={`border-2 border-gray-600 rounded px-3 py-1 w-44 text-sm text-center font-semibold ${isFormDisabled ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white'}`}
                />
              </div>
            )}

            {/* Input Tambahan Fitur UANG (Setor, Tarik, Transfer) */}
            {['SETOR', 'TARIK', 'TRANSFER'].includes(activeMenu) && (
              <div className="flex items-center justify-between gap-4">
                <label className="text-sm font-medium text-gray-700">
                  Nominal Uang (Rp) :
                </label>
                <input
                  type="number"
                  value={nominal}
                  onChange={(e) => setNominal(e.target.value)}
                  disabled={isFormDisabled}
                  placeholder="100000"
                  required
                  className={`border-2 border-gray-600 rounded px-3 py-1 w-44 text-sm text-center font-semibold ${isFormDisabled ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white'}`}
                />
              </div>
            )}
          </form>

          {/* Deretan Tombol Manajemen Aksi */}
          <div className="flex justify-end gap-3 mt-8 border-t pt-4">
            <button
              type="button"
              onClick={handleClear}
              className="border border-gray-400 text-gray-700 px-6 py-1.5 rounded shadow-sm text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading || isFormDisabled}
              className="bg-gray-300 text-gray-800 px-6 py-1.5 rounded shadow-sm text-sm font-semibold hover:bg-gray-400 transition-colors disabled:opacity-50"
            >
              {loading ? 'Memuat...' : 'Submit'}
            </button>
          </div>
        </div>

        {/* 12. SISI KANAN: Dialog Struk / Info Box Hasil Transaksi Real-time */}
        <div className="w-full md:w-[450px]">
          {dataResult && (
            <div className="border-2 border-gray-600 rounded-lg p-6 bg-white shadow-sm min-h-[300px]">
              <h3 className="text-md font-bold text-gray-800 border-b pb-2 mb-4">
                Info Struk Transaksi :
              </h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">No. Rekening</span>
                  <span className="font-bold text-gray-900">
                    {dataResult.norek || dataResult.norekPengirim}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Nama Nasabah</span>
                  <span className="font-bold text-gray-900">
                    {dataResult.nama || dataResult.namaPengirim}
                  </span>
                </div>

                {dataResult.norekTujuan && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Rekening Tujuan</span>
                    <span className="font-bold text-gray-900">
                      {dataResult.norekTujuan}
                    </span>
                  </div>
                )}
                {dataResult.namaTujuan && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Nama Penerima</span>
                    <span className="font-bold text-gray-900">
                      {dataResult.namaTujuan}
                    </span>
                  </div>
                )}

                {/* Nominal Mutasi Finansial */}
                {dataResult.nominalSetor && (
                  <div className="flex justify-between border-t pt-2">
                    <span className="text-gray-600">Nominal Setor</span>
                    <span className="font-bold text-emerald-600">
                      {formatIDR(dataResult.nominalSetor)}
                    </span>
                  </div>
                )}
                {dataResult.nominalTarik && (
                  <div className="flex justify-between border-t pt-2">
                    <span className="text-gray-600">Nominal Tarik</span>
                    <span className="font-bold text-red-600">
                      {formatIDR(dataResult.nominalTarik)}
                    </span>
                  </div>
                )}
                {dataResult.nominalTransfer && (
                  <div className="flex justify-between border-t pt-2">
                    <span className="text-gray-600">Nominal Keluar</span>
                    <span className="font-bold text-red-600">
                      {formatIDR(dataResult.nominalTransfer)}
                    </span>
                  </div>
                )}

                {dataResult.waktu && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Waktu Proses</span>
                    <span className="text-gray-700 font-medium">
                      {dataResult.waktu}
                    </span>
                  </div>
                )}

                {/* Sisa Akumulasi Saldo Akhir */}
                <div className="flex justify-between border-t-2 border-dashed pt-3 mt-4">
                  <span className="text-gray-800 font-bold">
                    Total / Sisa Saldo
                  </span>
                  <span className="font-extrabold text-blue-700 tracking-wide">
                    {formatIDR(
                      dataResult.saldo !== undefined
                        ? dataResult.saldo
                        : dataResult.totalSaldo !== undefined
                          ? dataResult.totalSaldo
                          : dataResult.sisaSaldo !== undefined
                            ? dataResult.sisaSaldo
                            : dataResult.sisaSaldoPengirim,
                    )}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Penanganan Status Error Sistem */}
          {error && (
            <div className="border-2 border-red-500 bg-red-50 text-red-700 rounded-lg p-5 text-sm shadow-sm">
              <h4 className="font-bold mb-1">Operasional Ditolak Server</h4>
              <p className="font-medium text-xs opacity-90">{error}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
