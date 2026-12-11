-- MariaDB dump 10.19  Distrib 10.4.28-MariaDB, for osx10.10 (x86_64)
--
-- Host: 127.0.0.1    Database: fst_repository
-- ------------------------------------------------------
-- Server version	10.4.28-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `access_histories`
--

DROP TABLE IF EXISTS `access_histories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `access_histories` (
  `id` varchar(191) NOT NULL,
  `userId` varchar(191) DEFAULT NULL,
  `documentId` varchar(191) NOT NULL,
  `action` enum('VIEW','DOWNLOAD') NOT NULL,
  `accessedAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `access_histories_userId_accessedAt_idx` (`userId`,`accessedAt`),
  KEY `access_histories_documentId_action_idx` (`documentId`,`action`),
  CONSTRAINT `access_histories_documentId_fkey` FOREIGN KEY (`documentId`) REFERENCES `documents` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `access_histories_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `access_histories`
--

LOCK TABLES `access_histories` WRITE;
/*!40000 ALTER TABLE `access_histories` DISABLE KEYS */;
INSERT INTO `access_histories` VALUES ('cmxcnfpp0000iuj40treykoll','cmxab0ym10001ruj4rlm3gh3z','doc-fst-18','VIEW','2026-12-07 02:26:25.620'),('cmxcnfpp0000juj40rcmfm04y','cmxab0ym10001ruj4rlm3gh3z','doc-fst-05','DOWNLOAD','2026-12-07 02:26:25.620'),('cmxcnfpp0000kuj40s12rbl6c','cmxab0ym10001ruj4rlm3gh3z','doc-fst-19','VIEW','2026-12-07 02:26:25.620'),('cmxcng4gi0001uj6uh47z6jbu','cmxab0ym10001ruj4rlm3gh3z','doc-fst-18','VIEW','2026-12-07 02:26:44.753'),('cmxcngdjy0003uj6uy5x932g0','cmxab0ym10001ruj4rlm3gh3z','doc-fst-18','VIEW','2026-12-07 02:26:56.542'),('cmxcnhcu90005uj6u563yf555','cmxab0ylw0000ruj4vs1w1lip','doc-fst-08','VIEW','2026-12-07 02:27:42.273');
/*!40000 ALTER TABLE `access_histories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bookmarks`
--

DROP TABLE IF EXISTS `bookmarks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `bookmarks` (
  `id` varchar(191) NOT NULL,
  `userId` varchar(191) NOT NULL,
  `documentId` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `bookmarks_userId_documentId_key` (`userId`,`documentId`),
  KEY `bookmarks_userId_idx` (`userId`),
  KEY `bookmarks_documentId_idx` (`documentId`),
  CONSTRAINT `bookmarks_documentId_fkey` FOREIGN KEY (`documentId`) REFERENCES `documents` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `bookmarks_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookmarks`
--

LOCK TABLES `bookmarks` WRITE;
/*!40000 ALTER TABLE `bookmarks` DISABLE KEYS */;
INSERT INTO `bookmarks` VALUES ('cmxcnfpot000buj40clhvgrp3','cmxab0ym10001ruj4rlm3gh3z','doc-fst-18','2026-12-07 02:26:25.614'),('cmxcnfpow000duj403genqw00','cmxab0ym10001ruj4rlm3gh3z','doc-fst-05','2026-12-07 02:26:25.616');
/*!40000 ALTER TABLE `bookmarks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `documents`
--

DROP TABLE IF EXISTS `documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `documents` (
  `id` varchar(191) NOT NULL,
  `title` varchar(300) NOT NULL,
  `authors` varchar(300) NOT NULL,
  `year` int(11) NOT NULL,
  `abstract` text NOT NULL,
  `keywords` varchar(500) NOT NULL,
  `category` enum('JURNAL','SKRIPSI','PENELITIAN','ARTIKEL','LAPORAN') NOT NULL,
  `fileName` varchar(255) NOT NULL,
  `filePath` varchar(500) NOT NULL,
  `fileSize` int(11) NOT NULL,
  `viewCount` int(11) NOT NULL DEFAULT 0,
  `downloadCount` int(11) NOT NULL DEFAULT 0,
  `studyProgramId` varchar(191) NOT NULL,
  `uploadedById` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `documents_category_idx` (`category`),
  KEY `documents_studyProgramId_idx` (`studyProgramId`),
  KEY `documents_year_idx` (`year`),
  KEY `documents_uploadedById_idx` (`uploadedById`),
  KEY `documents_createdAt_idx` (`createdAt`),
  CONSTRAINT `documents_studyProgramId_fkey` FOREIGN KEY (`studyProgramId`) REFERENCES `study_programs` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `documents_uploadedById_fkey` FOREIGN KEY (`uploadedById`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `documents`
--

LOCK TABLES `documents` WRITE;
/*!40000 ALTER TABLE `documents` DISABLE KEYS */;
INSERT INTO `documents` VALUES ('doc-fst-01','Kelimpahan Makrozoobentos di Perairan Situ Pamulang','Edward Alfin',2014,'The research on the abundance of macrozoobenthos in Situ Pamulang waters conducted in August 2014. This study aims to determined the types of macrozoobenthos and abundance in the region. This study used survey method with sampling at three (3) points by using purposive random sampling in Situ Pamulang waters. The results were obtained nine types of macrozoobenthos that overall there in 4 orders are 5 types of orders Sorbeoconcha, 2 types of orders Viviparoidea and each one kind of order Architaenioglossa and Hygrophyila. The abundance of macrozoobenthos between 25-2225 individuals/m2. Macrozoobenthos including low diversity index was 1.48. Macrozoobenthos dominance index of 0.25 so that it can be said there was no type that dominates in the region.','makrozoobentos, kelimpahan, keanekaragaman, situ pamulang, kualitas air','ARTIKEL','artikel-bio-2014-makrozoobentos-situ-pamulang.pdf','storage/uploads/artikel-bio-2014-makrozoobentos-situ-pamulang.pdf',220660,98,41,'cmxab0ym80007ruj45w0flbif','cmxab0ylw0000ruj4vs1w1lip','2026-12-07 02:26:25.526','2026-12-07 02:26:25.526'),('doc-fst-02','Karakteristik Beberapa Jenis Antibiotik Berdasarkan Pola Difraksi Sinar-X (XRD) dan Spektrum FTIR','Hendrawati, Anna Muawanah',2008,'Telah dilakukan pengukuran karakteristik difraksi sinar-x (XRD) terhadap beberapa jenis antibiotik. Penelitian ini bertujuan untuk memahami karakteristik difraksi sinar-x suatu antibiotik sebagai upaya untuk identifikasi antibiotik secara cepat. Dalam penelitian ini diamati karakteristik difraksi sinar-x dari 15 (lima belas) antibiotik yang tersedia di pasaran. Spektrum XRD diukur pada sudut 2θ antara 5° – 75° untuk dibandingkan dan dievaluasi mengenai bentuk kristalnya. Selanjutnya diukur pula spektrum XRD dari pencampuran antibiotik dengan tepung tapioka. Pengukuran spektrum infrared dengan FTIR juga dilakukan untuk menguji konsistensi hasil evaluasi spektrum XRD. Hasil penelitian menunjukkan bahwa amoxicillin dan ampicillin mempunyai struktur kristal yang sama, yaitu orthorombic primitif. Sayangnya baik XRD maupun FTIR, tidak memberikan nilai kuantitatif pada antibiotik. Oleh sebab itu, perbedaan konsentrasi dengan pencampuran tepung tapioka tidak dapat dideteksi. Walaupun demikian, metode ini terbukti dapat digunakan untuk membedakan komposisi zat penyusun antibiotik secara cepat dan akurat.','antibiotik, difraksi sinar-x, xrd, ftir, karakterisasi senyawa','ARTIKEL','artikel-kim-2008-antibiotik-xrd-ftir.pdf','storage/uploads/artikel-kim-2008-antibiotik-xrd-ftir.pdf',219768,134,62,'cmxab0ym70006ruj4khene7xp','cmxab0ylw0000ruj4vs1w1lip','2026-12-07 02:26:25.529','2026-12-07 02:26:25.529'),('doc-fst-03','Simulasi Jaringan Virtual Local Area Network (VLAN) Menggunakan POX Controller','M. Fahri, Saripiyanto',2017,'Keterbatasan LAN melahirkan sebuah teknologi VLAN yang memungkinkan adanya konfigurasi dari suatu jaringan komputer secara virtual (virtualisasi). Proses mencocokkan fleksibilitas virtualisasi server sulit dilakukan dengan switch tradisional, sebab logika kontrol untuk setiap switch terletak dalam logika switching yang sama. Software Defined Network (SDN) memisahkan control plane dari forwarding hardware. Migrasi logic control yang digunakan pada perangkat yang terintegrasi (misalnya switch ethernet) menjadi mudah diakses dan secara logis jaringan menjadi terpusat dalam hal pengendalian. Pada penelitian ini dilakukan simulasi jaringan VLAN menggunakan Pox controller sehingga dapat mengetahui hasil evaluasi jaringan VLAN menggunakan pox controller. Berdasarkan fase simulation, konfigurasi jaringan VLAN lebih ditekankan pada controller. Berdasarkan hasil pengujian nilai rata- rata jitter, pada jaringan VLAN menggunakan 2 buah switch nilai rata-rata Jitter sebesar 0,009 ms. Nilai rata-rata jitter tersebut lebih kecil dari nilai rata-rata jitter pada jaringan VLAN yang menggunakan 3 buah switch yaitu sebesar 0,027 ms. Sedangkan hasil pengujian nilai rata-rata packet loss memiliki nilai yang sama, yaitu 0%. Nilai rata-rata packet loss tersebut menunjukkan bahwa kedua skenario tersebut tidak terjadi kehilangan paket.','vlan, software defined network, sdn, pox controller, mininet','ARTIKEL','artikel-ti-2017-simulasi-vlan-pox-controller.pdf','storage/uploads/artikel-ti-2017-simulasi-vlan-pox-controller.pdf',351704,116,53,'cmxab0ym30002ruj4ej4sqr5m','cmxab0ylw0000ruj4vs1w1lip','2026-12-07 02:26:25.531','2026-12-07 02:26:25.531'),('doc-fst-04','Analisis Biaya Produksi dan Keuntungan Budidaya Lebah Heterotrigona itama di Rumah Kompos UIN Jakarta','Wahyu, Elpawati',2017,'Dari kebijakan Pemerintah dan surat Al-Qur’an An-Nahl ayat 68 beternak lebah sangat dianjurkan dan bermanfaat bagi masyarakat. Salah satu Salah satu lebah yang menjanjikan dan dapat dibudidayakan yaitu lebah Heterotrigona itama. Lebah tanpa sengat ini sangat tidak mengganggu lingkungan sekitar atau masyarakat, selain itu produk yang memiliki khasiat atau manfaat yang cukup banyak, juga dapat menghasilkan produk dengan harga yang jauh lebih tinggi dibandingkan lebah lain, Rumah Kompos UIN Jakarta merupakan tempat objek untuk mengembangkan penelitian dan usaha yang memanfaatkan lingkungan sekitar UIN Jakarta. Metode dasar penelitian ini adalah metode Tabulasi Deskriptif dengan menghitung Total Cost (TC), penerimaan (R), keuntungan (π), Profitabilitas, Titik Impas (BEP), Efisiensi Biaya (R/C Ratio) dan Payback Period. Waktu penelitian dari November 2016 sampai februari 2017. Hasil penelitian ini menunjukan bahwa Budidaya lebah Heterotrigona itama ini mengeluarkan biaya tetap sebesar Rp. 20.326.500,- dan biaya Variabel sebesar Rp. 1.282.100,- sehingga mengeluarkan biaya total sebesar Rp. 21.608.600,-. Jumlah penerimaan budidaya lebah Heterotrigona itama di Rumah Kompos UIN Jakarta sebesar Rp. 64.850.000,- dengan keuntungan sebesar Rp. 43.241.400,-.','biaya produksi, keuntungan, budidaya lebah, heterotrigona itama, agribisnis','JURNAL','jurnal-agr-2017-biaya-produksi-lebah-heterotrigona-itama.pdf','storage/uploads/jurnal-agr-2017-biaya-produksi-lebah-heterotrigona-itama.pdf',317883,89,37,'cmxab0ym90008ruj4uw5ntq1n','cmxab0ylw0000ruj4vs1w1lip','2026-12-07 02:26:25.534','2026-12-07 02:26:25.534'),('doc-fst-05','Mitigasi Risiko Proses Produksi Susu Sapi di Peternakan Sapi Dua Empat Jakarta Selatan','Tim Peneliti Agribisnis UIN Jakarta',2025,'This research aims to identify, measure, map, and recommend risk mitigation strategies and priorities that can be applied to control risks in the cow milk production process at Peternakan Sapi Dua Empat. The data used is primary and secondary data obtained through observation, interviews, and questionnaires. The analysis tools used are the House of Risk (HOR) and Pareto diagrams. The results of the study found 20 risk events and 28 risk causes. The highest Aggregate Risk Potential (ARP) value was found in the maintenance process, namely direct contact between healthy cows and sick cows (A8), in the milking process, namely the absence of a milking machine (A23), and in the packaging process, namely the absence of a milk quality testing device (A26). From the risk mapping, 13 priority risk causes were identified, which were through 18 mitigation strategies to improve risk control in the cow milk production process at Peternakan Sapi Dua Empat.','mitigasi risiko, produksi susu sapi, house of risk, manajemen risiko','JURNAL','jurnal-agr-2025-mitigasi-risiko-susu-sapi-dua-empat.pdf','storage/uploads/jurnal-agr-2025-mitigasi-risiko-susu-sapi-dua-empat.pdf',1273770,154,71,'cmxab0ym90008ruj4uw5ntq1n','cmxab0ylw0000ruj4vs1w1lip','2026-12-07 02:26:25.536','2026-12-07 02:26:25.536'),('doc-fst-06','Photocatalytic Degradation of Paraquat Dichloride using TiO2-Fe Nano Powder under Visible and Sunlight Irradiation','Linda, Siti Nurbayti, Adawiah',2020,'Paraquat dichloride, is an active herbicide with the chemical formula [(C6H7N2)]Cl2, and in the last decade became the most widely used agricultural pesticide in Indonesia. It has important role in oil palm plantations but recently appeared many problems and caused environmental pollution. In this research, photodegradation of paraquat herbicide using TiO2-Fe nano powder was investigated. The TiO2-Fe catalyst was prepared by the sol- gel method and characterized using XRD and DRS. The characterization results showed that Fe as a dopant on TiO2 produced a small crystal size. This condition can increase the performance of photocatalysis from the area of UV to visible light. Degradation of paraquat dichloride is carried out under visible and sunlight irradiation to significantly increase photocatalytic activity. Decreasing of paraquat content was observed for each 15 minutes and measured by spectrophotometer UV-Vis. The addition of 0.5 gram of TiO2-Fe catalyst to 50 mL of sample solution increased the degradation percent by 98.4% for 75 minutes with a concentration of Fe3+ 10% (w/w). These results indicate that the presence of Fe dopants on TiO2 can increase the photocatalytic activity of nano TiO2 particles from UV light to visible light.','fotodegradasi, paraquat dichloride, tio2-fe, nanokatalis, fotokatalitik','JURNAL','jurnal-kim-2020-fotodegradasi-paraquat-tio2-fe.pdf','storage/uploads/jurnal-kim-2020-fotodegradasi-paraquat-tio2-fe.pdf',969426,121,58,'cmxab0ym70006ruj4khene7xp','cmxab0ylw0000ruj4vs1w1lip','2026-12-07 02:26:25.539','2026-12-07 02:26:25.539'),('doc-fst-07','Prediksi Pergerakan Nilai Tukar Rupiah Terhadap Dolar Amerika Serikat Menggunakan Hidden Markov Model','Rachma',2016,'This study discusses about prediction of movement of Rupiah against US Dollar using Hidden Markov Model (HMM). The exchange rate of rupiah which studied is exchange rate of purchasing and exchange rate of selling of US Dollar to Rupiah. The exchange rate of purchasing and exchange rate of saling is devided into four states, namely down large, down small, small rise, and large rise are symbolized respectively S1, S2, S3, and S4. Probability of sequences of observation for three days later are computed by Forward and Bacward Algorithm. While the sequences of observation which optimized be obtained by Viterbi Algorithm. The sequences of observation which optimized within exchange rate of purchase is X* = {S3, S2, S3} and within exchange rate of sale is X* = {S2, S3, S2}. The last step is estimate of parameter which optimized using Baum-Welch Algorithm.','nilai tukar rupiah, hidden markov model, hmm, prediksi deret waktu','JURNAL','jurnal-mtk-2016-prediksi-nilai-tukar-rupiah-hmm.pdf','storage/uploads/jurnal-mtk-2016-prediksi-nilai-tukar-rupiah-hmm.pdf',574935,108,49,'cmxab0ym50004ruj41ws8q2vn','cmxab0ylw0000ruj4vs1w1lip','2026-12-07 02:26:25.541','2026-12-07 02:26:25.541'),('doc-fst-08','Analisis Kebutuhan Pegawai Berdasarkan Perhitungan Beban Kerja Pegawai di Fakultas Sains dan Teknologi','Mahmudi',2017,'UIN Syarif Hidayatullah Jakarta is one of the highest educational institutions that actively participate in undergraduate, master and doctoral programs with large numbers from year to year. The number of students is very much from year to year, spread to various faculties owned by UIN Syarif Hidayatullah Jakarta, Faculty of Science and Technology (FST), which is from 2548 active students until 2014. With a large number of college students, who owned by the FST program is too large to be able to produce effective services to the students so it is not surprising that the complaints given by students to the study program, which is considered less responsive in the students\' view, as the students complained to the Faculty in 2016 ini.Hal very want to know how about working in this case the secretary of FST program, to serve students with FTE (Full Time Equivalent) method. This method can provide information about what is needed in the categorize into normal, overload or underloadnya work from the secretary prodi.','analisis beban kerja, kebutuhan pegawai, manajemen sdm, sistem informasi','JURNAL','jurnal-si-2017-analisis-kebutuhan-pegawai-beban-kerja-fst.pdf','storage/uploads/jurnal-si-2017-analisis-kebutuhan-pegawai-beban-kerja-fst.pdf',504704,93,44,'cmxab0ym40003ruj4q8tlqndq','cmxab0ylw0000ruj4vs1w1lip','2026-12-07 02:26:25.545','2026-12-07 02:27:42.273'),('doc-fst-09','Zonasi Pertambangan Andesit di Kabupaten Purbalingga Provinsi Jawa Tengah','Yazid Hady',2020,'Purbalingga Regency has quite a large amount of Andesite, Sirtu and Tras Digging Materials. So a research was carried out in Purbalingga Regency to assist the Ministry of Energy and Mineral Resources (ESDM) in Determining the Mining Permit Zoning. This research was conducted only in 5 districts, namely Karangrejo District, Bojongsari District, Bobotsari District, Mrebet District and Kutasari District. The potential of Andesite Excavation Material with 2,159,081,136BCM resources spread across Karangrejo District, Bojongsari District, Bobotsari District, Mrebet District, and Kutasari District. Sirtu with 14,859,100BCM resources scattered in Karangrejo District, Bobotsari District, Bojongsari District and Mrebet District. Meanwhile, Tras with 15,510,500BCM resources which are only scattered in Karangrejo District. The determination to get the permit is closely related to the 11 parameters that have been shown in map form. Each of these parameters has a rating, weight, and value and a ming process is carried out in order to determine whether the area is suitable for permits, eligible for conditional permits, and not worthy of permits. Scores 10-19.5 are directed to be granted permission, scores 20-29.5 are directed to be eligible for conditional permission, while ≥ 30 are directed to be not granted permission.','zonasi pertambangan, batuan andesit, sig, purbalingga, geologi tambang','JURNAL','jurnal-tp-2020-zonasi-pertambangan-andesit-purbalingga.pdf','storage/uploads/jurnal-tp-2020-zonasi-pertambangan-andesit-purbalingga.pdf',291909,115,51,'cmxac9bmp0009ruxtfjoj5cqm','cmxab0ylw0000ruj4vs1w1lip','2026-12-07 02:26:25.549','2026-12-07 02:26:25.549'),('doc-fst-10','Laporan Kuliah Kerja Nyata (KKN) Kelompok Demapesa di Desa Rengasjajar','Kelompok KKN Demapesa UIN Jakarta',2023,'Dokumen akademik kategori laporan pada Program Studi TI Fakultas Sains dan Teknologi yang membahas mengenai Laporan Kuliah Kerja Nyata (KKN) Kelompok Demapesa di Desa Rengasjajar. Penelitian ini menyajikan analisis metodologis, pengolahan data empiris, serta pembahasan hasil untuk mendukung pengembangan ilmu pengetahuan di bidang TI.','kuliah kerja nyata, pengabdian masyarakat, desa rengasjajar, pemberdayaan','LAPORAN','laporan-ti-2023-kkn-demapesa-desa-rengasjajar.pdf','storage/uploads/laporan-ti-2023-kkn-demapesa-desa-rengasjajar.pdf',3011670,76,32,'cmxab0ym30002ruj4ej4sqr5m','cmxab0ylw0000ruj4vs1w1lip','2026-12-07 02:26:25.554','2026-12-07 02:26:25.554'),('doc-fst-11','Pengaruh Doping Titanium (Ti) terhadap Struktur Kristal dan Sifat Magnetik Manganat LaCaMnO3','Tim Peneliti Fisika Material UIN Jakarta',2016,'Dokumen akademik kategori penelitian pada Program Studi FIS Fakultas Sains dan Teknologi yang membahas mengenai Pengaruh Doping Titanium (Ti) terhadap Struktur Kristal dan Sifat Magnetik Manganat LaCaMnO3. Penelitian ini menyajikan analisis metodologis, pengolahan data empiris, serta pembahasan hasil untuk mendukung pengembangan ilmu pengetahuan di bidang FIS.','doping titanium, manganat, lacamno3, struktur kristal, sifat magnetik','PENELITIAN','penelitian-fis-2016-doping-ti-manganat-lacamno3.pdf','storage/uploads/penelitian-fis-2016-doping-ti-manganat-lacamno3.pdf',2039025,103,46,'cmxab0ym60005ruj42nzewebm','cmxab0ylw0000ruj4vs1w1lip','2026-12-07 02:26:25.566','2026-12-07 02:26:25.566'),('doc-fst-12','Analisis Daya Saing Ekspor Udang Beku Indonesia di Pasar Internasional','Natasha Avinda Albertina',2021,'Dokumen akademik kategori skripsi pada Program Studi AGR Fakultas Sains dan Teknologi yang membahas mengenai Analisis Daya Saing Ekspor Udang Beku Indonesia di Pasar Internasional. Penelitian ini menyajikan analisis metodologis, pengolahan data empiris, serta pembahasan hasil untuk mendukung pengembangan ilmu pengetahuan di bidang AGR.','daya saing, ekspor udang beku, rca, perdagangan internasional, agribisnis','SKRIPSI','skripsi-agr-2021-daya-saing-udang-beku-indonesia.pdf','storage/uploads/skripsi-agr-2021-daya-saing-udang-beku-indonesia.pdf',2899660,84,38,'cmxab0ym90008ruj4uw5ntq1n','cmxab0ylw0000ruj4vs1w1lip','2026-12-07 02:26:25.570','2026-12-07 02:26:25.570'),('doc-fst-13','Struktur Komunitas Plankton sebagai Bioindikator Kualitas Perairan Situ Asih Pulo','Yussi Sanjaya',2023,'Dokumen akademik kategori skripsi pada Program Studi BIO Fakultas Sains dan Teknologi yang membahas mengenai Struktur Komunitas Plankton sebagai Bioindikator Kualitas Perairan Situ Asih Pulo. Penelitian ini menyajikan analisis metodologis, pengolahan data empiris, serta pembahasan hasil untuk mendukung pengembangan ilmu pengetahuan di bidang BIO.','plankton, bioindikator, kualitas perairan, situ asih pulo, ekologi perairan','SKRIPSI','skripsi-bio-2023-plankton-bioindikator-situ-asih-pulo.pdf','storage/uploads/skripsi-bio-2023-plankton-bioindikator-situ-asih-pulo.pdf',2254357,91,42,'cmxab0ym80007ruj45w0flbif','cmxab0ylw0000ruj4vs1w1lip','2026-12-07 02:26:25.574','2026-12-07 02:26:25.574'),('doc-fst-14','Identifikasi Sebaran Mineral Menggunakan Metode Resistivitas dan Induced Polarization (IP) di Daerah Soe','Salsa Fajar Dini',2021,'Penelitian ini dilakukan di Kecamatan Soe, Kabupaten Timor Tengah Selatan, Provinsi Nusa Tenggara Timur. Kabupaten Timor Tengah Selatan khususnya di daerah Kecamatan Soe salah satunya memiliki potensi sumber daya mineral jenis mangan. Penelitian dilakukan menggunakan metode Geolistrik yang merupakan metode geofisika aktif untuk mempelajari sifat kelistrikan di dalam bumi dengan menginjeksikan arus ke dalam bumi. Penelitian ini bertujuan untuk mengidentifikasi sebaran mineral di bawah permukaan bumi berdasarkan nilai resistivitas atau tahanan jenis dan chargeability sehingga dapat dikorelasi dengan data geologi dan data singkapan batuan yang ada di lokasi penelitian. Pada penelitian ini menggunakan 2 metode geolistrik yaitu metode Resistivitas (Tahanan Jenis) dan metode Induced Polarization (Polarisasi Terinduksi) dengan konfigurasi Wenner-Schlumberger. Pengambilan data dilakukan pada 5 lintasan yaitu, Lintasan 01, Lintasan 02, Lintasan 03, Lintasan 04, dan Lintasan 05, lintasan yang diambil sepanjang 94 meter dengan spasi antar elektroda 2 meter. Pengolahan data penelitian dilakukan dengan menggunakan RES2DINV, Googole Earth Pro dan Voxler 4. Berdasarkan hasil penelitian, diperoleh korelasi dengan nilai resistivitas 5 – 213 Ωm dan nilai chargeability 6 – 38 msec merupakan batuan lempung, sisipan batupasir, batugamping dan mineral mangan.','sebaran mineral, geolistrik, resistivitas, induced polarization, geofisika','SKRIPSI','skripsi-fis-2021-sebaran-mineral-resistivitas-ip-soe.pdf','storage/uploads/skripsi-fis-2021-sebaran-mineral-resistivitas-ip-soe.pdf',1238801,88,39,'cmxab0ym60005ruj42nzewebm','cmxab0ylw0000ruj4vs1w1lip','2026-12-07 02:26:25.578','2026-12-07 02:26:25.578'),('doc-fst-15','Upgrading Limbah Tar Hasil Pirolisis Menjadi Fraksi Bahan Bakar Diesel','Atti Sholihah',2018,'Dokumen akademik kategori skripsi pada Program Studi KIM Fakultas Sains dan Teknologi yang membahas mengenai Upgrading Limbah Tar Hasil Pirolisis Menjadi Fraksi Bahan Bakar Diesel. Penelitian ini menyajikan analisis metodologis, pengolahan data empiris, serta pembahasan hasil untuk mendukung pengembangan ilmu pengetahuan di bidang KIM.','upgrading tar, pirolisis, bahan bakar diesel, katalis, energi terbarukan','SKRIPSI','skripsi-kim-2018-upgrading-limbah-tar-bahan-bakar-diesel.pdf','storage/uploads/skripsi-kim-2018-upgrading-limbah-tar-bahan-bakar-diesel.pdf',1940532,95,45,'cmxab0ym70006ruj4khene7xp','cmxab0ylw0000ruj4vs1w1lip','2026-12-07 02:26:25.582','2026-12-07 02:26:25.582'),('doc-fst-16','Peramalan Kasus Harian COVID-19 di Indonesia Menggunakan Metode Facebook Prophet','Melza Berliana',2023,'Dokumen akademik kategori skripsi pada Program Studi MTK Fakultas Sains dan Teknologi yang membahas mengenai Peramalan Kasus Harian COVID-19 di Indonesia Menggunakan Metode Facebook Prophet. Penelitian ini menyajikan analisis metodologis, pengolahan data empiris, serta pembahasan hasil untuk mendukung pengembangan ilmu pengetahuan di bidang MTK.','peramalan, covid-19, facebook prophet, time series, pemodelan matematika','SKRIPSI','skripsi-mtk-2023-peramalan-covid-indonesia-prophet.pdf','storage/uploads/skripsi-mtk-2023-peramalan-covid-indonesia-prophet.pdf',1558402,142,67,'cmxab0ym50004ruj41ws8q2vn','cmxab0ylw0000ruj4vs1w1lip','2026-12-07 02:26:25.586','2026-12-07 02:26:25.586'),('doc-fst-17','Pengembangan Sistem Informasi Layanan Member, Layanan Saprotan dan Layanan Asuransi','Muhammad Akbar',2023,'Muhammad Akbar – 11180930000139. Pengembangan Sistem Informasi Layanan Member, Layanan Saprotan dan Layanan Asuransi (Studi Kasus: Kartu Petani Berjaya Pemerintah Provinsi Lampung) Sarana produksi dibidang pertanian (Saprotan) meliputi pupuk, bibit dan pestisida merupakan faktor yang sangat penting dalam pengelolaan Supply Chain untuk peningkatan produktivitas kerja petani. Demikian pula perlindungan petani terhadap gagal panen produksi pertanian memerlukan asuransi pertanian. Kartu Petani Berjaya (KPB) merupakan program yang menghubungkan kepentingan pertanian dengan tujuan mendapatkan saprotan dan layanan asuransi pertanian serta pengelolaannya terhimpun dalam keanggotaan petani dan kelompok tani (poktan). Permasalahan utama saat ini petani kesulitan dalam monitoring informasi stok saprotan di Distributor dan Reseller (Kios) yang mengakibatkan lamanya dalam proses distribusi baik pupuk subsidi maupun non subsidi. Proses Administrasi dan klaim asuransi yang diajukan petani membutuhkan waktu yang lama karena dilakukan secara manual, belum adanya penyimpanan basis data dan lambatnya laporan biaya atau premi yang dikeluarkan apabila terjadi klaim. Tujuan yang dicapai dalam penelitian ini adalah pengembangan sistem informasi layanan Keanggotaan, permintaan transaksi serta distribusi Saprotan, dan proses pendaftaran serta pengajuan klaim asuransi pertanian.','sistem informasi, layanan member, saprotan, asuransi pertanian, web','SKRIPSI','skripsi-si-2023-sistem-informasi-layanan-member-saprotan-asuransi.pdf','storage/uploads/skripsi-si-2023-sistem-informasi-layanan-member-saprotan-asuransi.pdf',3647995,128,59,'cmxab0ym40003ruj4q8tlqndq','cmxab0ym10001ruj4rlm3gh3z','2026-12-07 02:26:25.590','2026-12-07 02:26:25.590'),('doc-fst-18','Prediksi Nilai Tukar Rupiah Terhadap Dolar AS Menggunakan Algoritma LSTM dengan Metode Rolling Windows','Muhammad Ashlah Rasyidi',2023,'Dokumen akademik kategori skripsi pada Program Studi TI Fakultas Sains dan Teknologi yang membahas mengenai Prediksi Nilai Tukar Rupiah Terhadap Dolar AS Menggunakan Algoritma LSTM dengan Metode Rolling Windows. Penelitian ini menyajikan analisis metodologis, pengolahan data empiris, serta pembahasan hasil untuk mendukung pengembangan ilmu pengetahuan di bidang TI.','lstm, deep learning, rolling windows, prediksi nilai tukar rupiah','SKRIPSI','skripsi-ti-2023-lstm-rolling-windows-nilai-tukar-rupiah.pdf','storage/uploads/skripsi-ti-2023-lstm-rolling-windows-nilai-tukar-rupiah.pdf',2647614,167,79,'cmxab0ym30002ruj4ej4sqr5m','cmxab0ym10001ruj4rlm3gh3z','2026-12-07 02:26:25.599','2026-12-07 02:26:56.542'),('doc-fst-19','Optimasi Keserasian Alat Muat dan Alat Angkut untuk Peningkatan Produktivitas Pengupasan Tanah Penutup di PT Bukit Asam','Rachmat Gunawan',2023,'PT Bukit Asam Tbk merupakan perusahaan tambang batubara Badan Usaha Milik Negara (BUMN) yang beroperasi di wilayah Tanjung Enim, Kabupaten Muara Enim, Provinsi Sumatera Selatan. Lokasi penambangan PT Bukit Asam Tbk terdiri dari 3 lokasi penambangan utama yaitu : Tambang Air Laya (TAL), Muara Tiga Besar (MTB), dan Banko. Pada kegiatan pengupasan tanah penutup di TAL Utara, alat utama yang digunakan, yaitu alat muat Komatsu PC 1250 dan alat angut Komatsu HD 785. Target rencana produksi tanah penutup pit TAL Utara pada bulan Agustus 2019 sebesar 530.000 BCM. Adapun berdasarkan data produksi aktual overburden masih belum tercapai, yaitu sebesar 498.573 BCM. Ketidaktercapainya target produksi ini dipengaruhi oleh hambatan-hambatan dari alat muat dan angkut yang digunakan, dari hambatan yang dapat dihindari maupun hambatan yang tidak dapat dihindari. Setelah melakukan pengurangan waktu hambatan yang dapat dihindari, efisiensi kerja alat muat dan angkut dapat meningkat sebesar 8% dari kondisi aktual. Sehingga produktivitas alat yang dihasilkan mencapai 582.267 BCM.','match factor, alat muat, alat angkut, tanah penutup, pertambangan','SKRIPSI','skripsi-tp-2023-optimasi-keserasian-alat-muat-angkut-bukit-asam.pdf','storage/uploads/skripsi-tp-2023-optimasi-keserasian-alat-muat-angkut-bukit-asam.pdf',1983593,111,52,'cmxac9bmp0009ruxtfjoj5cqm','cmxab0ylw0000ruj4vs1w1lip','2026-12-07 02:26:25.604','2026-12-07 02:26:25.604');
/*!40000 ALTER TABLE `documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `reviews` (
  `id` varchar(191) NOT NULL,
  `userId` varchar(191) NOT NULL,
  `documentId` varchar(191) NOT NULL,
  `rating` int(11) NOT NULL,
  `comment` text NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `reviews_userId_documentId_key` (`userId`,`documentId`),
  KEY `reviews_documentId_idx` (`documentId`),
  CONSTRAINT `reviews_documentId_fkey` FOREIGN KEY (`documentId`) REFERENCES `documents` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `reviews_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` VALUES ('cmxcnfpox000fuj4086ateljb','cmxab0ym10001ruj4rlm3gh3z','doc-fst-18',5,'Metodologi rolling windows pada LSTM dijelaskan dengan runtut dan sangat membantu sebagai referensi penelitian time series.','2026-12-07 02:26:25.617','2026-12-07 02:26:25.617'),('cmxcnfpoy000huj409299lc6c','cmxab0ym10001ruj4rlm3gh3z','doc-fst-19',5,'Studi kasus match factor alat muat-angkut di PT Bukit Asam sangat aplikatif dan datanya lengkap.','2026-12-07 02:26:25.618','2026-12-07 02:26:25.618');
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `study_programs`
--

DROP TABLE IF EXISTS `study_programs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `study_programs` (
  `id` varchar(191) NOT NULL,
  `code` varchar(20) NOT NULL,
  `nameId` varchar(150) NOT NULL,
  `nameEn` varchar(150) NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `study_programs_code_key` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `study_programs`
--

LOCK TABLES `study_programs` WRITE;
/*!40000 ALTER TABLE `study_programs` DISABLE KEYS */;
INSERT INTO `study_programs` VALUES ('cmxab0ym30002ruj4ej4sqr5m','TI','Teknik Informatika','Informatics Engineering','2026-12-05 11:03:29.595','2026-12-07 02:26:25.491'),('cmxab0ym40003ruj4q8tlqndq','SI','Sistem Informasi','Information Systems','2026-12-05 11:03:29.597','2026-12-07 02:26:25.496'),('cmxab0ym50004ruj41ws8q2vn','MTK','Matematika','Mathematics','2026-12-05 11:03:29.598','2026-12-07 02:26:25.501'),('cmxab0ym60005ruj42nzewebm','FIS','Fisika','Physics','2026-12-05 11:03:29.599','2026-12-07 02:26:25.502'),('cmxab0ym70006ruj4khene7xp','KIM','Kimia','Chemistry','2026-12-05 11:03:29.599','2026-12-07 02:26:25.504'),('cmxab0ym80007ruj45w0flbif','BIO','Biologi','Biology','2026-12-05 11:03:29.600','2026-12-07 02:26:25.504'),('cmxab0ym90008ruj4uw5ntq1n','AGR','Agribisnis','Agribusiness','2026-12-05 11:03:29.601','2026-12-07 02:26:25.506'),('cmxac9bmp0009ruxtfjoj5cqm','TP','Teknik Pertambangan','Mining Engineering','2026-12-05 11:37:59.329','2026-12-07 02:26:25.507');
/*!40000 ALTER TABLE `study_programs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` varchar(191) NOT NULL,
  `name` varchar(150) NOT NULL,
  `email` varchar(191) NOT NULL,
  `passwordHash` varchar(255) NOT NULL,
  `role` enum('ADMIN','USER') NOT NULL DEFAULT 'USER',
  `nimNip` varchar(50) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_key` (`email`),
  KEY `users_role_idx` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('cmxab0ylw0000ruj4vs1w1lip','Administrator FST','admin@fst.ac.id','$2b$10$ip4hjnIfUVSE39SYzEEWdujVKUtS6iIMTDq1KjvwGTlXP36eSHbIS','ADMIN','198501012010011001','2026-12-05 11:03:29.588','2026-12-07 02:26:25.447'),('cmxab0ym10001ruj4rlm3gh3z','Budi Santoso','mahasiswa@fst.ac.id','$2b$10$RZGJmDFLl1IlLdk7OynaM.7U/I8DE6M.y9YYPS5YXfs.6f5hVGaTq','USER','11220910000001','2026-12-05 11:03:29.594','2026-12-07 02:26:25.487');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'fst_repository'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-07 10:20:52
