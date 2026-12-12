/** @type {import('../../i18n-types.js').Translation} */
const methodology = {
	title: 'Cara dan alasan kalkulator ini bekerja',
	contents: {
		heading: 'Di halaman ini',
		items: [
			{ href: '#why', label: 'Alasan menggunakan kalkulator ini' },
			{ href: '#inputs', label: 'Cara setiap input mengubah hasil' },
			{ href: '#algorithm', label: 'Algoritma' },
			{ href: '#example', label: 'Contoh perhitungan' },
			{ href: '#share', label: 'Bagikan setup' },
			{ href: '#limits', label: 'Batasan model ini' },
			{ href: '#sources', label: 'Sumber perbandingan' }
		]
	},
	why: {
		heading: 'Alasan menggunakan kalkulator ini',
		intro:
			'Kalkulator populer memberikan tekanan awal yang baik. Kalkulator tersebut menjawab pertanyaan yang berbeda. SILCA mencari tekanan saat impedansi permukaan mulai memperlambat sepeda. Wolf Tooth mencari tekanan terendah yang masih sesuai dengan medan dan peralatan. SRAM dan Zipp memberikan titik awal untuk jenis berkendara dan pelek yang dipilih. Kalkulator ini menampilkan seluruh perhitungannya, memberikan batas aman untuk setiap roda, dan memungkinkan kamu menentukan tujuan.',
		comparison: {
			headings: [
				'Kalkulator',
				'Pertanyaan yang dijawab',
				'Input utama yang diminta',
				'Penjelasan pada halamannya'
			],
			rows: [
				{
					label: 'Kalkulator ini',
					cells: [
						'Tekanan ban berapa yang sesuai dengan beban, volume ban, permukaan, dan tujuan yang kamu tentukan?',
						'Berat total, jenis sepeda, ukuran roda, lebar internal pelek, lebar ban depan dan belakang, sistem ban, permukaan, dan prioritas.',
						'Setiap koefisien, eksponen, pengali, dan titik kalibrasi. Semuanya tersedia di halaman ini.'
					]
				},
				{
					label: 'SILCA Pro',
					cells: [
						'Seberapa tinggi tekanan dapat dinaikkan sebelum impedansi permukaan mengambil alih dan hambatan gelinding kembali meningkat?',
						'Berat sistem, permukaan berkendara, ukuran ban, dan jenis sepeda.',
						'Alasan di balik konsep titik peralihan dan tautan ke pengujian hambatan gelinding di lapangan.'
					]
				},
				{
					label: 'Wolf Tooth',
					cells: [
						'Berapa tekanan terendah yang sesuai dengan medan, gaya berkendara, dan peralatan?',
						'Berat, setup ban, jenis casing, kondisi berkendara, suhu saat pengisian dan berkendara, ukuran roda, serta lebar ban yang diukur atau tertera pada dinding samping untuk setiap roda.',
						'Filosofi tekanan rendah dan penjelasan setiap pengaturan, termasuk kompensasi suhu.'
					]
				},
				{
					label: 'SRAM atau Zipp AXS',
					cells: [
						'Berapa tekanan awal yang sesuai dengan jenis berkendara, ban, casing, diameter roda, dan pelek ini?',
						'Jenis berkendara, permukaan kering atau basah, berat sistem, lebar ban depan dan belakang, casing ban, diameter roda, jenis pelek, dan lebar internal pelek.',
						'Cara menemukan setiap input. Kalkulator berjalan di aplikasi AXS atau di web.'
					]
				}
			]
		},
		gives: {
			heading: 'Yang kamu dapatkan',
			audit: {
				term: 'Kamu dapat memeriksa angkanya.',
				text: 'Rumus, titik kalibrasi, dan setiap pengali ditulis di bawah. Kamu dapat mengulang perhitungannya sendiri sebelum mempercayai hasilnya.'
			},
			bounds: {
				term: 'Kamu mendapatkan batasan, bukan hanya satu angka.',
				text: 'Setiap roda mendapatkan tekanan yang disarankan, rentang, dan tekanan aman minimum. Pelek hookless memiliki tekanan aman maksimum yang mutlak.'
			},
			goal: {
				term: 'Kamu menentukan tujuannya.',
				text: 'Prioritas adalah input dengan faktor yang dipublikasikan. SILCA mengoptimalkan titik peralihan impedansi. Wolf Tooth mengutamakan tekanan terendah yang masih dapat digunakan. SRAM memberikan titik awal untuk jenis berkendara yang kamu pilih.'
			},
			tubes: {
				term: 'Sistem ban mengubah hasil di sini.',
				text: 'SILCA menyatakan bahwa jenis ban tidak mengubah tekanan pada titik peralihannya. Di sini, sistem ban mengubah pengali, batas bawah, dan rentang.'
			},
			wheels: {
				term: 'Kedua roda dihitung secara terpisah.',
				text: 'Roda depan dan belakang menggunakan beban serta lebar ban masing-masing.'
			},
			access: {
				term: 'Tidak ada penghalang antara kamu dan angkanya.',
				beforeLink:
					'Ini adalah satu aplikasi web progresif. Aplikasi dapat dipasang di perangkat dan bekerja secara offline. Akun atau katalog produk tidak diperlukan. Satu',
				link: 'kode berbagi',
				afterLink: 'membawa setiap input, sehingga satu tautan dapat menghasilkan kembali hasil yang sama persis.'
			}
		},
		otherTools: {
			heading: 'Saat alat lain lebih sesuai',
			text: 'Pilih kalkulator lain jika kamu memerlukan kompensasi suhu, tabel khusus merek atau casing, atau titik peralihan yang berasal dari pengujian hambatan gelinding. Kalkulator ini tidak memodelkan suhu, kekakuan casing, atau hambatan gelinding, dan tidak memiliki tabel khusus merek.'
		}
	},
	inputs: {
		heading: 'Cara setiap input mengubah hasil',
		baseline: {
			before:
				'Semua contoh di bawah dimulai dari satu setup. Setup tersebut memiliki berat total 75 kg, sepeda gravel atau sepeda balap endurance, roda 700c atau 622 mm, lebar internal pelek 22 mm, ban 40 mm pada kedua roda, tubeless pada pelek hooked, aspal dengan retakan dan lubang kecil, serta prioritas seimbang. Hasilnya adalah',
			front: '33 psi depan',
			middle: 'dan',
			rear: '36 psi belakang',
			after:
				'Rentangnya 32 hingga 34 psi di depan dan 35 hingga 37 psi di belakang. Tekanan aman minimum adalah 30 psi di depan dan 33 psi di belakang.'
		},
		intro: {
			beforeWheelLoad:
				'Setiap perubahan di bawah hanya mengubah satu input dan mempertahankan setup lainnya. Istilah ini mengikuti glosarium proyek.',
			wheelLoad: 'Beban roda',
			between: 'adalah bagian berat total yang ditanggung oleh satu roda.',
			effectiveWidth: 'Lebar ban efektif',
			after: 'adalah lebar ban setelah lebar pelek diperhitungkan.'
		},
		totalWeight: {
			heading: 'Berat total',
			text: 'Ini mencakup pengendara, sepeda, air, dan tas. Nilainya diberikan dalam kg dari 35 hingga 160. Berat yang lebih besar menaikkan kedua tekanan. Beban masuk ke rumus dasar dengan eksponen 0,80. Perubahan dari 75 kg ke 85 kg menaikkan tekanan depan dari 33 ke 36 psi dan tekanan belakang dari 36 ke 40 psi. Sistem yang lebih berat memerlukan tekanan internal yang lebih tinggi agar ban tidak berdeformasi terlalu jauh.'
		},
		bicycleType: {
			heading: 'Jenis sepeda dan postur',
			before: 'Ini menentukan pembagian',
			term: 'beban roda',
			after: 'yang digunakan. Pilih gravel atau sepeda balap endurance, sepeda balap race atau aero, flat bar tegak, atau sepeda lipat. Sepeda dengan posisi tegak dan sepeda lipat menanggung lebih banyak berat di belakang. Sepeda aero menanggung lebih banyak berat di depan dibandingkan gravel. Kalkulator menggeser setiap bagian setengah jalan menuju pembagian yang sama rata sebelum menggunakannya. Dari setup dasar, perubahan ke sepeda flat bar tegak menurunkan tekanan depan dari 33 ke 31 psi dan menaikkan tekanan belakang dari 36 ke 38 psi.'
		},
		wheelSize: {
			heading: 'Ukuran roda',
			text: 'Ini adalah diameter dudukan bead dalam mm. Pilihannya berkisar dari 622 mm, yaitu 700c atau 29 in, hingga 349 mm, yaitu 16 in. Roda yang lebih kecil menaikkan tekanan. Eksponennya adalah 0,22, sehingga pengaruhnya kecil. Perubahan dari 622 mm ke 584 mm mempertahankan tekanan depan pada 33 psi dan menaikkan tekanan belakang dari 36 ke 37 psi setelah pembulatan. Roda yang lebih kecil memiliki bidang kontak yang lebih pendek, sehingga memerlukan sedikit lebih banyak tekanan untuk beban yang sama.'
		},
		rimWidth: {
			heading: 'Lebar internal pelek',
			text: 'Ini adalah jarak antara dinding pelek dalam mm, dari 13 hingga 35. Input ini opsional. Pelek yang lebih lebar membentangkan casing dan menambah volume udara, sehingga tekanan turun. Perubahan dari 22 mm ke 28 mm menurunkan tekanan depan dari 33 ke 30 psi dan tekanan belakang dari 36 ke 33 psi. Kosongkan input dan kalkulator akan memperkirakannya sebagai lebar ban dikali 0,55, dengan batas antara 15 dan 32 mm. Pada ban 40 mm, perkiraannya adalah 22 mm, sama dengan setup dasar.'
		},
		tireWidth: {
			heading: 'Lebar ban',
			before: 'Ini adalah lebar nominal dalam mm, dari 23 hingga 65. Input ini memiliki pengaruh paling besar. Eksponen pada',
			term: 'lebar ban efektif',
			after: 'adalah negatif 1,58. Perubahan dari 40 mm ke 44 mm menurunkan tekanan depan dari 33 ke 29 psi dan tekanan belakang dari 36 ke 32 psi. Perubahan dari 40 mm ke 28 mm menaikkan tekanan depan menjadi 50 psi dan tekanan belakang menjadi 55 psi. Ban yang lebih lebar menampung lebih banyak udara dan menopang beban pada tekanan yang lebih rendah. Atur lebar belakang yang berbeda dengan menghapus centang pada Lebar ban depan dan belakang sama.'
		},
		tubeSystem: {
			heading: 'Sistem ban dalam atau tubeless',
			text: 'Ini adalah setup ban dalam atau tubeless di dalam ban. Pilihannya adalah butyl, TPU gravel, TPU tipis ultraringan, tubeless pada pelek hooked, dan tubeless pada pelek hookless. Tubeless dan hookless mengalikan nilai dasar dengan 0,91. Butyl dan TPU tipis ultraringan mengalikannya dengan 1,00. TPU gravel mengalikannya dengan 0,97. Perubahan dari tubeless ke butyl menaikkan tekanan depan dari 33 ke 36 psi dan tekanan belakang dari 36 ke 40 psi. Tubeless menghilangkan risiko ban bocor karena terjepit, sehingga ban dapat bekerja pada tekanan yang lebih rendah. TPU gravel memberikan rentang satu sisi dari target hingga satu psi di atasnya. Pelek hookless membatasi target pada 72 psi.'
		},
		surface: {
			heading: 'Permukaan jalan',
			text: 'Ini adalah kondisi tempat sepeda berjalan. Aspal dengan retakan dan lubang kecil dikalikan 1,00. Aspal mulus dikalikan 1,06. Aspal rusak dengan lubang tajam yang dalam dikalikan 1,08. Gravel kasar atau jalan tanah dikalikan 0,94. Gravel kasar menurunkan tekanan depan dari 33 ke 31 psi dan tekanan belakang dari 36 ke 34 psi. Aspal mulus menaikkannya menjadi 35 dan 38 psi. Lubang tajam yang dalam menaikkannya menjadi 35 dan 39 psi. Permukaan kasar lebih sesuai dengan tekanan rendah untuk cengkeraman dan peredaman benturan. Lubang tajam dan permukaan halus lebih sesuai dengan tekanan tinggi untuk kecepatan atau perlindungan dari ban terjepit.'
		},
		priority: {
			heading: 'Prioritas utama',
			text: 'Ini adalah tujuan utama kamu. Kenyamanan dikalikan 1,00. Seimbang dikalikan 1,07. Efisiensi dikalikan 1,14. Perlindungan dikalikan 1,18. Kenyamanan menghasilkan 31 psi di depan dan 34 psi di belakang. Efisiensi menghasilkan 35 dan 38 psi. Perlindungan menghasilkan 36 dan 40 psi. Kenyamanan mengutamakan ban yang lebih lentur untuk meredam benturan. Efisiensi mengurangi kerugian akibat lenturan casing. Perlindungan mengurangi benturan pelek dan kebocoran.'
		},
		quickReference: {
			heading: 'Tabel referensi cepat',
			headings: ['Satu perubahan dari setup dasar', 'Tekanan ban depan', 'Tekanan ban belakang'],
			rows: [
				{ label: 'Setup dasar', cells: ['33 psi', '36 psi'] },
				{ label: 'Berat total 85 kg', cells: ['36 psi', '40 psi'] },
				{ label: 'Sepeda flat bar tegak', cells: ['31 psi', '38 psi'] },
				{ label: 'Roda 584 mm', cells: ['33 psi', '37 psi'] },
				{ label: 'Pelek 28 mm', cells: ['30 psi', '33 psi'] },
				{ label: 'Ban 44 mm', cells: ['29 psi', '32 psi'] },
				{ label: 'Ban 28 mm', cells: ['50 psi', '55 psi'] },
				{ label: 'Ban dalam butyl', cells: ['36 psi', '40 psi'] },
				{ label: 'Ban dalam TPU gravel', cells: ['35 psi', '38 psi'] },
				{ label: 'Aspal mulus', cells: ['35 psi', '38 psi'] },
				{ label: 'Gravel kasar', cells: ['31 psi', '34 psi'] },
				{ label: 'Lubang tajam yang dalam', cells: ['35 psi', '39 psi'] },
				{ label: 'Prioritas kenyamanan', cells: ['31 psi', '34 psi'] },
				{ label: 'Prioritas efisiensi', cells: ['35 psi', '38 psi'] },
				{ label: 'Prioritas perlindungan', cells: ['36 psi', '40 psi'] }
			]
		}
	},
	algorithm: {
		heading: 'Algoritma',
		idea: {
			heading: 'Ide dasar dalam bahasa sederhana',
			text: 'Mulai dari satu setup referensi yang diukur. Sesuaikan tekanan berdasarkan beban, volume ban, dan diameter roda. Kalikan dengan pilihan prioritas, permukaan, dan sistem ban kamu. Naikkan hasilnya ke tekanan aman minimum jika diperlukan. Tambahkan rentang yang sempit. Terapkan batas hookless jika sesuai. Bulatkan ke psi penuh untuk tampilan. Kalkulator bekerja dalam psi secara internal dan hanya mengonversi satuan saat menampilkan hasil.'
		},
		step1: {
			heading: 'Langkah 1: Bagi beban',
			text: 'Jenis sepeda memberikan bagian awal untuk roda depan. Kalkulator menggesernya setengah jalan menuju pembagian yang sama rata. Roda belakang mengambil sisanya.',
			table: {
				headings: ['Jenis sepeda', 'Bagian awal roda depan', 'Bagian yang digunakan: depan / belakang'],
				rows: [
					{ label: 'Gravel atau sepeda balap endurance', cells: ['0,44', '0,47 / 0,53'] },
					{ label: 'Sepeda balap race atau aero', cells: ['0,47', '0,485 / 0,515'] },
					{ label: 'Flat bar tegak', cells: ['0,38', '0,44 / 0,56'] },
					{ label: 'Sepeda lipat', cells: ['0,36', '0,43 / 0,57'] }
				]
			},
			notice: {
				lead: 'Beban yang ditampilkan pada hasil.',
				text: 'Angka beban roda di samping hasil menggunakan bagian yang sama. Untuk setup dasar, hasil menampilkan 35,3 kg di depan dan 39,8 kg di belakang.'
			}
		},
		step2: {
			heading: 'Langkah 2: Tentukan lebar ban efektif',
			text: 'Lebar pelek mengubah lebar ban saat terpasang. Jika kamu mengosongkan lebar pelek, kalkulator akan memperkirakannya terlebih dahulu.',
			example: 'Pada setup dasar, hasilnya adalah 40 + 0,4 x (22 - 20) = 40,8 mm untuk setiap roda.'
		},
		step3: {
			heading: 'Langkah 3: Skalakan dari titik kalibrasi',
			text: 'Tekanan dasar menggunakan fungsi pangkat dari satu setup referensi. Beban referensi yang sama digunakan untuk kedua roda.',
			explanation:
				'Titik kalibrasi adalah pengendara dan sepeda seberat 65 kg pada jenis gravel, dengan ban 40 mm pada pelek 22 mm dan roda 700c. Titik ini menghasilkan 30,0 psi di depan dan sekitar 33,0 psi di belakang. Beban referensi 30,55 kg berasal dari 65 kg x 0,47. Tekanan awal belakang lebih tinggi karena bagian belakang adalah 0,53.'
		},
		step4: {
			heading: 'Langkah 4: Terapkan tiga pengali',
			text: 'Prioritas dan permukaan dikalikan bersama terlebih dahulu. Sistem ban dikalikan setelahnya.',
			table: {
				headings: ['Prioritas', 'Faktor', 'Permukaan', 'Faktor', 'Sistem ban', 'Faktor'],
				rows: [
					{ cells: ['Kenyamanan', '1,00', 'Aspal dengan retakan', '1,00', 'Butyl', '1,00'] },
					{ cells: ['Seimbang', '1,07', 'Aspal mulus', '1,06', 'TPU gravel', '0,97'] },
					{ cells: ['Efisiensi', '1,14', 'Lubang tajam yang dalam', '1,08', 'TPU tipis ultraringan', '1,00'] },
					{ cells: ['Perlindungan', '1,18', 'Gravel kasar', '0,94', 'Tubeless hooked atau hookless', '0,91'] }
				]
			}
		},
		step5: {
			heading: 'Langkah 5: Terapkan tekanan aman minimum',
			text: 'Batas bawah menggunakan tekanan sebelum pengali sistem ban. Dengan demikian, batas bawah tetap terkait dengan beban dan lebar, bukan pilihan sistem ban.',
			explanation:
				'Pada setup dasar, nilai sebelum pengali sistem ban adalah 35,99 psi di depan dan 39,63 psi di belakang. Batas bawahnya adalah 30 psi dan 33 psi. Kedua target tetap berada di atas batas bawah masing-masing.'
		},
		step6: {
			heading: 'Langkah 6: Tentukan rentang',
			text: 'Rentang berada satu psi di bawah dan satu psi di atas target. Batas bawahnya tidak pernah berada di bawah tekanan aman minimum. Ban dalam TPU gravel menggunakan rentang dari target hingga satu psi di atasnya.'
		},
		step7: {
			heading: 'Langkah 7: Batasi tekanan pada pelek hookless',
			text: 'Hanya pelek hookless yang memiliki tekanan aman maksimum. Setiap target di atas 72,5 psi menjadi 72 psi, dan rentangnya menjadi 71 hingga 72 psi. Sebagai contoh, berat total 100 kg, ban 23 mm, roda 700c, prioritas perlindungan, lubang dalam, dan pelek hookless menghasilkan 72 psi pada kedua roda.'
		},
		step8: {
			heading: 'Langkah 8: Bulatkan dan tampilkan',
			text: 'Target dan batas bawah menggunakan psi penuh. Hasil juga menampilkan tekanan yang sama dalam bar, dengan 0,0689476 bar per psi. Nilai bar hanya mengubah tampilan.'
		}
	},
	example: {
		heading: 'Contoh perhitungan',
		text: 'Berikut setup dasar yang dihitung melalui setiap langkah. Angka yang sama muncul dalam tabel referensi cepat.',
		table: {
			headings: ['Langkah', 'Depan', 'Belakang'],
			rows: [
				{ label: 'Beban setelah pembagian', cells: ['35,25 kg', '39,75 kg'] },
				{ label: 'Lebar ban efektif', cells: ['40,8 mm', '40,8 mm'] },
				{ label: 'Tekanan dasar', cells: ['33,64 psi', '37,04 psi'] },
				{ label: 'Setelah prioritas dan permukaan, faktor 1,07', cells: ['35,99 psi', '39,63 psi'] },
				{ label: 'Setelah faktor tubeless 0,91', cells: ['32,75 psi', '36,07 psi'] },
				{ label: 'Tekanan aman minimum', cells: ['30 psi', '33 psi'] },
				{ label: 'Target setelah pembulatan', cells: ['33 psi', '36 psi'] },
				{ label: 'Rentang', cells: ['32 hingga 34 psi', '35 hingga 37 psi'] }
			]
		}
	},
	share: {
		heading: 'Bagikan setup',
		intro: {
			beforeCode: 'Satu',
			code: 'kode berbagi',
			betweenCodeSetup: 'menyimpan satu',
			setup: 'setup tersimpan',
			betweenSetupLink:
				'Kode tersebut membawa nama setup, input, dan pilihan lebar yang sama. Satu',
			link: 'tautan berbagi',
			beforeQuery: 'menempatkan kode di alamat halaman sebagai',
			query: '?s=',
			afterQuery: 'Pengendara lain dapat membukanya di perangkat lain. Kode tidak memerlukan akun atau server.'
		},
		language:
			'Bahasa bukan bagian dari kode berbagi. Tautan berbagi dapat memuat lang secara terpisah, sehingga pilihan bahasa dapat dibawa dalam alamat tanpa mengubah kode.',
		create: {
			heading: 'Buat kode berbagi',
			open: { before: 'Buka', link: 'kalkulator', after: 'dan isi formulir.' },
			save: { before: 'Pada kartu Setup tersimpan, pilih', button: 'Simpan', after: 'dan beri nama setup.' },
			select: { before: 'Pilih setup tersimpan, lalu pilih', button: 'Bagikan', after: '.' },
			copy: 'Salin kode atau tautan dari dialog.'
		},
		open: {
			heading: 'Buka kode berbagi',
			beforeLoad: 'Buka tautan berbagi, atau buka kartu Setup tersimpan dan tempel kode atau tautan ke',
			load: 'Muat dari kode berbagi',
			between: 'Formulir akan terisi dan perkiraan akan muncul. Kartu juga menyediakan',
			add: 'Tambah ke setup tersimpan',
			after: '.'
		},
		snapshot:
			'Kode adalah snapshot. Kode tidak kedaluwarsa dan tidak berubah saat setup tersimpan berubah. Perubahan pada setup menghasilkan kode baru.',
		payload: {
			heading: 'Isi kode',
			intro: 'Kode adalah payload biner yang ringkas, bukan objek JSON. Byte disusun dalam urutan berikut:',
			table: {
				headings: ['Bagian', 'Ukuran', 'Nilai'],
				rows: [
					{ label: 'Versi', cells: ['1 byte', '1'] },
					{ label: 'Flag', cells: ['1 byte', 'Bit 0: lebar sama. Bit 1: lebar pelek tersedia.'] },
					{ label: 'Panjang nama', cells: ['1 byte', 'Jumlah byte UTF-8'] },
					{ label: 'Nama', cells: ['Bervariasi', 'UTF-8'] },
					{ label: 'Berat total', cells: ['2 byte', '(kg - 35) x 100'] },
					{ label: 'Jenis sepeda', cells: ['1 byte', 'Indeks opsi'] },
					{ label: 'Ukuran roda', cells: ['1 byte', 'Indeks opsi'] },
					{ label: 'Sistem ban', cells: ['1 byte', 'Indeks opsi'] },
					{ label: 'Permukaan', cells: ['1 byte', 'Indeks opsi'] },
					{ label: 'Prioritas', cells: ['1 byte', 'Indeks opsi'] },
					{ label: 'Lebar ban depan', cells: ['2 byte', '(mm - 23) x 100'] },
					{
						label: 'Lebar ban belakang',
						cells: ['2 byte, opsional', '(mm - 23) x 100. Dihilangkan saat flag lebar yang sama aktif.']
					},
					{
						label: 'Lebar internal pelek',
						cells: ['2 byte, opsional', '(mm - 13) x 100. Dihilangkan saat input kosong.']
					},
					{ label: 'Checksum', cells: ['2 byte', 'CRC-16 CCITT-FALSE untuk byte di atas'] }
				]
			},
			details:
				'Angka 16-bit menggunakan little-endian. Nilai numerik menggunakan dua desimal, sehingga setiap langkah formulir tetap tepat. Nilai dengan lebih banyak desimal dibulatkan menjadi dua.'
		},
		encoding: {
			heading: 'Cara kode disandikan',
			text: 'Payload disandikan dengan Crockford base32. Alfabetnya menghilangkan I, L, O, dan U untuk menghindari kekeliruan. Tampilan mengelompokkan kode menjadi empat karakter dengan tanda hubung. Tautan menggunakan kode yang sama tanpa tanda hubung. Decoder mengabaikan huruf besar atau kecil, tanda hubung, dan spasi. Decoder juga memperlakukan I dan L sebagai 1, serta O sebagai 0.',
			exampleIntro: 'Setup pada contoh perhitungan menghasilkan kode ini:',
			linkIntro: 'Kode yang sama dalam sebuah tautan:',
			lengths:
				'Kode biasanya terdiri dari sekitar 50 hingga 60 karakter dengan tanda hubung, atau sekitar 48 karakter tanpa tanda hubung. Nama setup yang panjang menghasilkan kode yang lebih panjang.'
		},
		checks: {
			heading: 'Cara kode diperiksa',
			items: [
				'Input harus terdiri dari 512 karakter atau kurang setelah tanda hubung dan spasi dihilangkan.',
				'Input hanya boleh menggunakan karakter Crockford base32, termasuk alias I, L, dan O.',
				'Byte versi harus bernilai 1.',
				'Byte flag hanya boleh menggunakan bit 0 dan 1.',
				'Nama harus terdiri dari 1 hingga 60 karakter, menggunakan UTF-8 yang valid, dan tidak mengandung karakter kontrol.',
				'Panjang byte harus sesuai dengan field opsional.',
				'CRC-16 harus sesuai dengan payload.',
				'Setiap indeks opsi dan nilai numerik harus berada dalam rentang yang dipublikasikan.'
			],
			failure:
				'Kode yang gagal dalam satu pemeriksaan akan ditolak seluruhnya. Formulir tidak berubah, dan halaman menampilkan pesan kesalahan.'
		},
		omitted: {
			heading: 'Yang tidak disimpan dalam kode',
			text: 'Kode tidak menyimpan Tekanan yang disarankan, Rentang, tekanan aman minimum, atau Tema. Penerima menghitung ulang perkiraan dari input. Tema tetap tersimpan di setiap perangkat. Bahasa juga tidak disimpan dalam kode. Tautan berbagi dapat membawa lang secara terpisah, dan bahasa tetap tersimpan di setiap perangkat kecuali tautan memberikan override yang valid.'
		},
		limits: {
			heading: 'Batasan kode berbagi',
			items: [
				'Kode adalah snapshot. Kode tidak kedaluwarsa dan tidak dapat dicabut. Perubahan pada setup menghasilkan kode baru.',
				'Kode tidak bersifat rahasia. Siapa pun yang memilikinya dapat membaca setup.',
				'Perlakukan kode sebagai input yang tidak tepercaya. Decoder memeriksa setiap field.',
				'Tautan query input lama tidak dibaca. Tautan tersebut membuka formulir kosong. Gunakan tautan kode berbagi.'
			]
		}
	},
	modelLimits: {
		heading: 'Batasan model ini',
		items: [
			'Ini adalah model empiris yang diskalakan dari satu titik kalibrasi. Model ini tidak diturunkan dari prinsip dasar, dan proyek ini tidak memiliki data pengujian ban yang memvalidasinya.',
			'Tidak ada makalah penelitian atau sumber yang dikutip dalam proyek ini untuk eksponen atau pengali.',
			'Model ini tidak memperhitungkan suhu, kekakuan casing, ban khusus merek, atau hambatan gelinding.',
			'Hasilnya adalah tekanan awal. Periksa batas yang tercetak pada ban dan batas yang ditetapkan oleh pembuat pelek. Jika keduanya berbeda, ikuti nilai yang lebih rendah.',
			'Gunakan hasil sebagai titik awal. Sesuaikan berdasarkan rasa ban dan tanda seperti goyangan, pantulan, atau benturan pelek.'
		]
	},
	sources: {
		heading: 'Sumber perbandingan',
		text: 'Ini adalah halaman utama yang digunakan untuk perbandingan di atas. Halaman-halaman tersebut dibaca pada 7 Desember 2026.',
		links: [
			{
				href: 'https://silca.cc/blogs/silca/tire-pressure-calculator-explained',
				title: 'SILCA, Tire Pressure Calculator Explained'
			},
			{
				href: 'https://silca.cc/pages/pro-tire-pressure-calculator',
				title: 'SILCA, Professional Tire Pressure Calculator'
			},
			{
				href: 'https://wolftoothcomponents.com/pages/tire-pressure-calculator',
				title: 'Wolf Tooth, Bike Tire Pressure Calculator'
			},
			{
				href: 'https://www.sram.com/en/zipp/learn/how-to-calculate-tire-pressure',
				title: 'SRAM and Zipp, How to Calculate Tire Pressure'
			},
			{ href: 'https://axs.sram.com/guides/tire/pressure', title: 'SRAM AXS, Tire Pressure Guide' }
		]
	}
};

export default methodology;
