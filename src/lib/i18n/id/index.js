/** @type {import('../i18n-types.js').Translation} */
const id = {
	common: {
		skipToMain: 'Langsung ke konten utama',
		pageLinks: 'Tautan halaman',
		language: 'Bahasa',
		english: 'English',
		indonesian: 'Bahasa Indonesia',
		select: 'Pilih...',
		required: ' (wajib diisi)',
		helpFor: 'Bantuan untuk {label}'
	},
	theme: {
		label: 'Tema',
		system: 'Sistem',
		light: 'Terang',
		dark: 'Gelap'
	},
	pages: {
		calculator: {
			title: 'Kalkulator Tekanan Ban Sepeda',
			description: 'Hitung tekanan ban sepeda depan dan belakang dari berat, roda, ban, dan permukaan jalan.',
			subtitle: 'Isi kolom wajib untuk menghitung tekanan ban depan dan belakang.'
		},
		methodology: {
			title: 'Cara dan alasan kalkulator ini bekerja',
			description: 'Alasan memakai kalkulator tekanan ban ini, pengaruh setiap input pada hasil, dan rumus lengkap di balik estimasinya.',
			subtitle: 'Metode tekanan ban yang transparan dan dijelaskan sampai tuntas.'
		},
		privacy: {
			title: 'Kebijakan privasi',
			description: 'Cara kalkulator tekanan ban sepeda ini menggunakan penyimpanan browser, tautan berbagi, dan hosting statis.',
			subtitle: 'Penjelasan sederhana tentang penyimpanan browser, tautan berbagi, dan hosting statis.'
		}
	},
	nav: {
		calculator: 'Kembali ke kalkulator',
		methodology: 'Cara dan alasan kalkulator ini bekerja',
		privacy: 'Kebijakan privasi'
	},
	form: {
		title: 'Setup Sepeda dan Jalan',
		loadAndBike: 'Beban dan sepeda',
		tires: 'Ban',
		roadAndPriority: 'Jalan dan prioritas',
		sameWidth: 'Lebar ban depan dan belakang sama',
		calculate: 'Hitung',
		clearAll: 'Hapus semua'
	},
	fields: {
		totalWeight: {
			label: 'Berat total (kg)',
			validationLabel: 'Berat total',
			help: 'Berat total',
			tip: 'Berat total yang lebih besar menaikkan tekanan ban depan dan belakang agar beban tertopang tanpa membuat ban terlalu tertekan.',
			hint: 'Badan + sepeda + air + tas (1 kg = 2,2 lbs)',
			placeholder: '35 hingga 160'
		},
		bikeType: {
			label: 'Jenis sepeda dan postur',
			tip: 'Mengubah pembagian berat ke roda depan dan belakang. Sepeda dengan posisi tegak dan sepeda lipat memberi lebih banyak beban ke roda belakang.'
		},
		wheelSize: {
			label: 'Ukuran roda',
			tip: 'Roda yang lebih kecil punya bidang kontak yang lebih pendek, jadi butuh tekanan yang sedikit lebih tinggi daripada roda besar.'
		},
		rimInternalWidth: {
			label: 'Lebar internal pelek (mm)',
			validationLabel: 'Lebar internal pelek',
			help: 'Lebar internal pelek',
			tip: 'Pelek yang lebih lebar menambah lebar ban terpasang dan volume udara, sehingga menurunkan target tekanan. Kosongkan untuk estimasi dari lebar ban.',
			hint: 'Opsional: kosongkan untuk estimasi dari lebar ban',
			placeholder: '13 hingga 35'
		},
		tireWidthFront: {
			label: 'Lebar ban (mm)',
			labelWhenSplit: 'Lebar ban depan (mm)',
			validationLabel: 'Lebar ban depan',
			help: 'Lebar ban',
			tip: 'Ban yang lebih lebar menampung lebih banyak udara dan sangat menurunkan target tekanan. Ban yang lebih sempit butuh tekanan lebih tinggi.',
			hint: '1 inci = 25,4 mm',
			placeholder: '23 hingga 65'
		},
		tireWidthRear: {
			label: 'Lebar ban belakang (mm)',
			validationLabel: 'Lebar ban belakang',
			help: 'Lebar ban belakang',
			tip: 'Ban belakang yang lebih lebar menampung lebih banyak udara dan sangat menurunkan tekanan belakang. Ban yang lebih sempit butuh tekanan lebih tinggi.',
			placeholder: '23 hingga 65'
		},
		tubeType: {
			label: 'Sistem ban dalam atau tubeless',
			tip: 'Tubeless menurunkan tekanan dan menghilangkan risiko ban dalam terjepit. TPU gravel sedikit menurunkan tekanan. Pelek hookless punya tekanan aman maksimum 72,5 psi.'
		},
		surface: {
			label: 'Permukaan jalan',
			tip: 'Gravel kasar menurunkan tekanan untuk cengkeraman. Aspal mulus dan lubang tajam yang dalam menaikkan tekanan untuk kecepatan atau perlindungan dari ban terjepit.'
		},
		priority: {
			label: 'Prioritas utama',
			tip: 'Kenyamanan menurunkan tekanan untuk menyerap guncangan. Efisiensi dan perlindungan menaikkan tekanan untuk mengurangi lenturan ban dan benturan pelek.'
		}
	},
	options: {
		bikeType: [
			'Gravel atau sepeda balap endurance (drop bar)',
			'Sepeda balap race atau aero (drop bar)',
			'Flat bar tegak (hybrid, kota, atau MTB)',
			'Sepeda lipat'
		],
		wheelSize: [
			'700c / 29 inci (622 mm)',
			'650b / 27,5 inci (584 mm)',
			'26 inci (559 mm)',
			'24 inci (507 mm)',
			'20 inci (406 mm)',
			'16 inci (349 mm)'
		],
		tubeType: [
			'Ban dalam butyl standar',
			'Ban dalam TPU gravel (32 mm hingga 47 mm)',
			'Ban dalam TPU tipis ultraringan (35 g atau kurang)',
			'Tubeless (pelek hooked)',
			'Tubeless (pelek hookless)'
		],
		surface: [
			'Aspal mulus',
			'Aspal dengan retakan dan lubang kecil',
			'Aspal rusak dengan lubang tajam yang dalam',
			'Gravel kasar atau jalan tanah'
		],
		priority: [
			'Kenyamanan maksimum di jalan kasar',
			'Kenyamanan, perlindungan, dan kecepatan yang seimbang',
			'Kecepatan atau efisiensi maksimum',
			'Perlindungan maksimum untuk pelek dan dari kebocoran'
		]
	},
	validation: {
		between: '{label} harus antara {min} dan {max}.',
		invalidShareCode: 'Kode berbagi ini tidak valid. Pastikan kamu menyalin seluruh kodenya.'
	},
	results: {
		title: 'Tekanan yang disarankan',
		front: 'Depan',
		rear: 'Belakang',
		range: 'Rentang: {value}',
		minimumSafe: 'Tekanan aman minimum: {value}',
		rangeWord: 'hingga',
		announcement: 'Tekanan yang disarankan untuk ban depan {front}, rentang {frontRange}. Tekanan yang disarankan untuk ban belakang {rear}, rentang {rearRange}.',
		wheelLoad: 'Beban roda',
		wheelLoadValue: 'Depan {front} kg / Belakang {rear} kg',
		effectiveWidth: 'Lebar ban efektif',
		effectiveWidthValue: 'Depan {front} mm / Belakang {rear} mm',
		effectiveWidthEstimatedValue: 'Depan {front} mm / Belakang {rear} mm (estimasi dari lebar ban)',
		shareCodeInvalidTitle: 'Kode berbagi tidak valid',
		fixInvalidTitle: 'Perbaiki nilai yang tidak valid',
		requiredFieldsTitle: 'Kolom wajib belum diisi',
		requiredFieldsValue: '{fields}.',
		hooklessTitle: 'Batas pelek hookless',
		hooklessBody: 'Pelek hookless punya tekanan aman maksimum 72,5 psi (5,0 bar). Tekanan dibatasi demi keamanan.',
		tpuTitle: 'Aturan ban dalam TPU',
		tpuWidth: 'Gunakan ban dalam yang sesuai untuk lebar ban {width}, bukan ban dalam TPU road yang sempit.',
		tpuPump: 'Pompa hanya 3 psi hingga 5 psi di luar ban saat pemasangan.',
		tpuCheck: 'Periksa tekanan ban dan kekencangan pentil sebelum setiap perjalanan.',
		adjustTitle: 'Tanda untuk menyesuaikan tekanan sebesar 2 psi',
		addStrong: 'Tambah 2 psi',
		addText: ' jika pelek terasa terbentur, ban bergeser saat menikung, atau ban bocor karena terjepit.',
		lowerStrong: 'Kurangi 2 psi',
		lowerText: ' (tetap di atas tekanan aman minimum) jika setang bergetar atau ban memantul saat melewati retakan.',
		widthRange: '{front} mm hingga {rear} mm'
	},
	setups: {
		title: 'Setup tersimpan',
		sharedLoaded: 'Setup yang dibagikan "{name}" berhasil dimuat.',
		addShared: 'Tambah ke setup tersimpan',
		loadFromCode: 'Muat dari kode berbagi',
		pastePlaceholder: 'Tempel kode atau tautan',
		pasteHint: 'Tempel kode dari pengendara lain, atau tautan lengkapnya.',
		loadCode: 'Muat kode',
		selectEmpty: 'Belum ada setup tersimpan',
		selectPlaceholder: 'Pilih setup tersimpan...',
		savedHint: 'Setup tersimpan tetap ada di browser ini. Saat kamu memilih setup tersimpan, Simpan akan memakai namanya.',
		save: 'Simpan',
		load: 'Muat',
		share: 'Bagikan',
		rename: 'Ganti nama',
		delete: 'Hapus',
		saveDialog: 'Simpan setup',
		renameDialog: 'Ganti nama setup',
		deleteDialog: 'Hapus setup',
		shareDialog: 'Bagikan setup',
		setupName: 'Nama setup',
		newSetupName: 'Nama setup baru',
		renameHint: 'Nama baru tidak boleh sama dengan setup tersimpan lainnya.',
		emptyNameHint: 'Masukkan nama untuk menyimpan input saat ini sebagai setup baru.',
		updateHint: 'Menyimpan akan mengganti input yang tersimpan di setup ini.',
		conflictHint: 'Nama ini dipakai setup tersimpan lain. Pilih nama lain.',
		createHint: 'Menyimpan akan membuat setup baru.',
		shareText: 'Bagikan "{name}" dengan kode ini. Kode berisi setup dan tidak kedaluwarsa.',
		shareCode: 'Kode berbagi',
		anyoneWithCode: 'Siapa pun yang punya kode ini bisa memuat setupnya.',
		copyCode: 'Salin kode',
		shareLink: 'Tautan berbagi',
		copyLink: 'Salin tautan',
		close: 'Tutup',
		deleteText: 'Hapus setup "{name}"? Tindakan ini tidak bisa dibatalkan.',
		nameExample: 'Contoh: Gravel, jalan kering',
		cancel: 'Batal',
		messages: {
			storageSaved: 'Penyimpanan browser tidak tersedia. Setup tidak berhasil disimpan.',
			storageRenamed: 'Penyimpanan browser tidak tersedia. Nama setup tidak berhasil diubah.',
			storageDeleted: 'Penyimpanan browser tidak tersedia. Setup tidak berhasil dihapus.',
			pasteRequired: 'Tempel kode berbagi atau tautan.',
			invalidShareCode: 'Kode berbagi ini tidak valid. Pastikan kamu menyalin seluruh kodenya.',
			codeLoaded: 'Kode berbagi berhasil dimuat.',
			cannotShare: 'Setup ini tidak bisa dibagikan. Periksa nilainya.',
			codeCopied: 'Kode berbagi berhasil disalin.',
			linkCopied: 'Tautan berbagi berhasil disalin.',
			copyFailed: 'Gagal menyalin.',
			clipboardUnavailable: 'Papan klip tidak tersedia.',
			nameRequired: 'Masukkan nama untuk setup ini.',
			newNameRequired: 'Masukkan nama baru untuk setup ini.',
			nameTooLong: 'Gunakan maksimal {max} karakter untuk nama.',
			invalidInputs: 'Perbaiki input yang tidak valid sebelum menyimpan.',
			duplicateName: 'Setup bernama "{name}" sudah ada. Pilih nama lain.',
			saved: 'Setup "{name}" berhasil disimpan.',
			updated: 'Setup "{name}" berhasil diperbarui.',
			loaded: 'Setup "{name}" berhasil dimuat.',
			unchanged: 'Nama tidak berubah.',
			renamed: 'Nama setup berhasil diubah menjadi "{name}".',
			deleted: 'Setup berhasil dihapus.'
		}
	}
};

export default id;
