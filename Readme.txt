Aplikasi baru menjalankan 5 modul sesuai deskripsi di power point :
1. Cek saldo
2. Setor tunai
3. Tarik tunai
4. Transfer antar rekening
5. Pembayaran tagihan telepon

masih belum ada form login, form tambah data pelanggan dan data tagihan,
data masih diinput manual ke DB.

bisa ditest menggunakan data berikut :
NO Telepon
0851223344
0851998877
0851334455
0851445566
0851556677
0851667788
0851778899
0851889900
0851990011
0852001122

No Rekening
10001
10002
10003
10004
10005
10006
10007
10008
10009
10010

saat ini arsitektur nya masih menggunakan :

[ Frontend (Vercel) ] --(Koneksi HTTP / API via URL Ngrok)--> [ Backend (Lokal + Ngrok) ]

         |                                                                |
         +------------------(Koneksi Database Langsung)--------------------+
                                         |
                                         v
                            [ Database (Supabase Cloud) ]
					
					
url frontend nya : 
https://aplikasi-banking-crm-on6u-seven.vercel.app/ 

note : kalau ada issue belum bisa transaksi, kemungkinan kondisi ngrok sedang Off. bisa diinfokan untuk dinyalakan terlebih dahulu.

saat ini masih dilakukan :
mencoba daftarkan backend ke Vercel juga agar selalu online 							