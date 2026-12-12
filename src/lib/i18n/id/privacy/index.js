/** @type {import('../../i18n-types.js').Translation} */
const privacy = {
	title: 'Kebijakan privasi',
	short: {
		heading: 'Ringkasnya',
		lead: 'Tidak perlu akun atau profil pribadi.',
		text: 'Perhitungan berjalan di browser kamu. Aplikasi tidak menyimpan input kamu di database atau mengirimnya ke server aplikasi.',
		claims: 'Situs ini tidak memiliki cookie, analitik, pelacak, atau skrip pihak ketiga.',
		share: 'Membuka tautan berbagi mengirim seluruh query string, termasuk nama setup dan input, ke hosting statis sebagai bagian dari permintaan halaman. Jangan masukkan informasi pribadi ke nama setup atau tautan berbagi.'
	},
	owner: {
		heading: 'Pemilik dan tanggal berlaku',
		beforeLink: 'Situs ini dikelola oleh Taufik Hidayat. Situsnya adalah',
		link: 'hidayat.dev',
		afterLink: '.',
		effectiveDate: 'Tanggal berlaku: 11 Desember 2026.'
	},
	onDevice: {
		heading: 'Penyimpanan browser dan fitur perangkat',
		intro:
			'Lima fitur menggunakan penyimpanan atau API browser. Pilihan tema, setup tersimpan, dan bahasa tetap di perangkat kamu. Penulisan ke papan klip hanya terjadi setelah kamu mengklik. Tautan berbagi berbeda karena seluruh query string dikirim ke hosting statis saat tautan dibuka.',
		theme: {
			heading: 'Pilihan tema',
			text: 'Kalkulator memiliki pemilih Tema dengan opsi Sistem, Terang, dan Gelap. Pilihan kamu disimpan di penyimpanan lokal browser dengan kunci "theme". Setiap halaman membacanya saat dimuat, sehingga semua halaman mempertahankan tampilan yang sama. Nilai ini tetap berada di perangkat kamu. Hapus data situs di browser untuk menghapusnya.'
		},
		saved: {
			heading: 'Setup tersimpan',
			text: 'Kalkulator memiliki bagian Setup tersimpan. Saat kamu menyimpan setup, input disimpan di penyimpanan lokal browser dengan kunci "presets". Kunci ini mempertahankan nama lamanya agar data dari versi sebelumnya tetap dapat dimuat. Setup tersimpan tidak mencakup hasil perhitungan atau tema. Kamu dapat memuat, mengganti nama, atau menghapus setup tersimpan di kalkulator. Kamu juga dapat menghapus semua setup tersimpan dengan menghapus data situs di browser.'
		},
		share: {
			heading: 'Kode berbagi dan tautan berbagi',
			beforeClear:
				'Tombol Bagikan membuat kode berbagi dari satu setup tersimpan. Kode menyimpan nama setup dan input. Kode tidak memuat bahasa. Tautan berbagi menempatkan kode di alamat halaman dan dapat membawa lang secara terpisah. Siapa pun yang menerima kode atau tautan dapat membaca setup dan melihat hasilnya. Aplikasi tidak menyimpan kode atau input di database. Membuka tautan berbagi mengirim seluruh query string ke hosting statis. Klik',
			clearAll: 'Hapus semua',
			afterClear:
				'pada kalkulator untuk menghapus parameter s dari bilah alamat tetapi mempertahankan lang.',
			loadBefore:
				'Untuk memuat kode, buka kartu Setup tersimpan dan tempel kode atau tautan lengkap ke',
			load: 'Muat dari kode berbagi',
			loadAfter: '.'
		},
		language: {
			heading: 'Pilihan bahasa',
			selection:
				"Pemilih Bahasa menawarkan English dan Bahasa Indonesia. Pilihan kamu disimpan di penyimpanan lokal browser dengan kunci 'lang' hanya saat kamu menggunakan pemilih tersebut.",
			override:
				'Alamat dengan ?lang=en atau ?lang=id yang valid menjadi override sementara. Override ini tidak mengganti preferensi bahasa yang tersimpan.',
			detection:
				'Jika kamu belum memilih bahasa, situs dapat mendeteksi bahasa browser secara otomatis tanpa menyimpan hasil deteksi tersebut. Hapus data situs di browser untuk menghapus pilihan bahasa yang tersimpan.'
		},
		clipboard: {
			heading: 'Papan klip',
			text: 'Mengklik Salin kode atau Salin tautan di dialog Bagikan akan menulis teks ke papan klip kamu. Tindakan ini hanya terjadi saat kamu mengklik. Situs tidak membaca papan klip kamu.'
		}
	},
	notCollected: {
		heading: 'Yang tidak dilakukan situs ini',
		items: [
			'Tidak diperlukan akun atau proses masuk.',
			'Tidak ada formulir yang dikirim ke mana pun. Formulir kalkulator hanya menghitung ulang hasil di perangkat kamu.',
			'Tidak ada cookie yang disetel atau dibaca.',
			'Tidak ada analitik, pelacak, atau skrip pihak ketiga yang berjalan di halaman ini.',
			'Tidak ada nama, alamat email, atau detail kontak lain yang dikumpulkan.',
			'Aplikasi tidak menjual data atau mengirimnya ke layanan analitik.'
		],
		closing:
			'Aplikasi tidak memiliki sistem akun atau database aplikasi untuk mengakses, memperbaiki, mengekspor, atau menghapus input kamu. Kamu dapat menghapus setup tersimpan di kalkulator kapan saja. Kamu juga dapat menghapus data situs di browser untuk menghapus semua setup tersimpan, nilai tema, dan nilai bahasa, seperti dijelaskan di atas. Log permintaan hosting statis terpisah dari aplikasi. Hubungi pemilik jika kamu punya pertanyaan tentang log tersebut.'
	},
	changes: {
		heading: 'Perubahan pada kebijakan ini',
		text: 'Jika situs ini mulai mengumpulkan data, halaman ini akan diperbarui dan tanggal berlaku di atas akan berubah.'
	},
	contact: {
		heading: 'Kontak',
		text: 'Pertanyaan tentang kebijakan ini dapat dikirim melalui salah satu saluran berikut:',
		items: [
			{ label: 'Email:', href: 'mailto:taufik@hidayat.dev', text: 'taufik@hidayat.dev' },
			{ label: 'Threads:', href: 'https://www.threads.com/@hidayat.dev_', text: '@hidayat.dev_' },
			{
				label: 'Instagram:',
				href: 'https://www.instagram.com/hidayat.dev_/',
				text: '@hidayat.dev_'
			}
		]
	}
};

export default privacy;
