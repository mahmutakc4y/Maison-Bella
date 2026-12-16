'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const S=1254,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
const faces=[
 {key:'defne',name:'Defne',styles:['Dalgalı','Balerin topuzu'],axis:637,lip:[650,775],nose:[646,649],cheek:[467,625,811,619],ear:[362,627,911,623],
 lips:'M527 750 C555 765 593 730 625 733 Q638 734 651 739 Q667 731 680 733 C715 735 744 753 774 743 C756 758 742 788 712 807 Q684 826 652 824 C594 825 570 790 545 766 Z',
 seam:'M528 750 C573 776 612 765 649 771 C692 769 747 767 773 744',
 eye:[[435,492,474,457,530,463,570,506,526,515,469,516],[838,490,798,455,749,459,707,506,764,511,808,514]],
 brow:['M388 432 Q405 391 479 404 Q566 412 598 457 Q523 438 469 424 Q423 412 388 432','M684 457 Q702 415 793 400 Q855 388 878 426 Q847 407 814 416 Q751 436 684 457'],
 face:'M364 453 Q381 177 604 182 Q659 201 709 180 Q881 176 916 452 L880 686 Q864 822 718 916 Q642 962 550 913 Q406 816 393 690 Z',
 hair:['M211 538 Q182 409 299 157 Q360 35 396 0 H850 Q1032 172 1022 411 L951 459 Q926 502 908 422 Q831 125 675 190 Q649 198 590 182 Q432 161 359 405 L300 431 L335 606 L391 663 Q487 1113 352 1254 H0 L86 932 Z M947 484 Q1001 449 1050 773 L1200 1254 H932 L846 901 L883 667 L951 585Z','M324 426 Q363 138 441 121 L524 0 H766 L835 129 Q949 231 930 444 Q838 151 670 197 Q445 158 353 447Z']},
 {key:'maya',name:'Maya',styles:['Kıvırcık topuz','Bukleler'],axis:626,lip:[631,839],nose:[628,677],cheek:[446,663,802,660],ear:[333,687,925,682],
 lips:'M494 807 C533 818 580 776 610 783 Q626 790 641 786 C681 772 732 819 771 805 C747 835 728 875 681 889 Q630 907 574 885 C534 867 522 836 494 807Z',
 seam:'M494 807 C539 835 591 825 628 833 C681 827 729 833 771 805',
 eye:[[410,535,450,500,508,500,551,553,507,549,455,571],[841,534,800,496,747,502,704,553,747,547,802,571]],
 brow:['M356 452 Q387 392 437 399 Q538 408 577 472 Q544 460 451 426 Q409 406 356 452','M677 469 Q724 404 820 397 Q865 400 887 456 Q846 409 813 421 Q729 448 677 469'],
 face:'M331 475 Q322 276 461 193 Q554 153 637 172 Q750 122 828 232 Q940 326 915 480 L893 738 Q869 889 744 993 Q640 1074 516 991 Q378 881 352 711 Z',
 hair:['M304 535 Q179 273 228 187 L149 0 H1086 Q1093 291 932 525 Q904 291 753 164 Q635 190 567 161 Q359 211 304 535','M75 1060 Q-8 743 169 319 L320 0 H926 Q1153 299 1177 952 L1254 1141 L860 1023 L897 744 L977 449 L907 480 Q822 104 631 165 Q412 143 329 463 L286 466 L331 676 L400 994 L185 1129 Z']},
 {key:'lara',name:'Lara',styles:['Kısa dalga','Örgülü topuz'],axis:648,lip:[655,825],nose:[650,689],cheek:[471,666,827,658],ear:[357,655,945,647],
 lips:'M527 795 C563 801 605 776 634 782 Q654 790 671 784 C704 775 748 799 783 792 C759 819 746 848 705 866 Q654 888 597 864 C565 848 550 817 527 795Z',
 seam:'M527 795 C556 820 615 815 654 822 C702 814 752 821 783 792',
 eye:[[438,519,487,484,536,490,577,531,528,530,489,546],[858,518,822,483,760,486,719,529,766,530,813,545]],
 brow:['M389 451 Q435 386 560 439 L598 474 Q515 440 465 432 Q427 419 389 451','M696 475 Q708 424 817 413 Q878 407 910 451 Q864 421 823 428 Q749 447 696 475'],
 face:'M371 485 Q415 276 535 186 Q724 44 882 258 Q945 343 934 497 L910 698 Q908 841 745 972 Q651 1040 548 963 Q405 852 389 705 Z',
 hair:['M162 1025 Q21 672 251 237 Q265 111 474 0 H834 Q1001 76 1049 354 L1148 907 Q1005 1060 883 1001 L869 907 L925 699 L988 435 L934 451 Q881 135 692 145 Q464 111 365 494 L328 529 L360 690 L425 949 L367 1051Z','M305 497 Q125 102 422 0 H802 Q1074 119 967 452 Q894 162 706 161 Q438 185 361 514Z']},
 {key:'mina',name:'Mina',styles:['Düz fön','Dağınık topuz'],axis:639,lip:[644,843],nose:[645,699],cheek:[463,683,821,681],ear:[344,685,934,682],
 lips:'M522 809 C560 824 595 794 628 800 Q643 805 661 800 C692 794 736 822 766 808 C747 830 722 877 681 886 Q646 897 611 886 Q558 872 522 809Z',
 seam:'M522 809 C562 838 596 829 643 839 Q736 835 766 808',
 eye:[[439,548,482,512,538,514,568,564,527,558,478,576],[841,551,794,512,745,517,717,565,761,561,805,579]],
 brow:['M381 494 Q416 434 481 438 Q555 443 589 486 Q441 447 381 494','M690 487 Q721 440 805 437 Q857 439 892 497 Q840 448 690 487'],
 face:'M345 498 Q351 291 630 217 Q913 258 933 496 L917 705 Q887 890 735 991 Q629 1050 528 978 Q385 864 362 715Z',
 hair:['M165 1172 Q212 900 247 369 Q308 34 480 0 H805 Q1009 126 1014 565 L1122 1197 L875 1098 L823 932 L918 718 L998 486 L935 502 Q886 274 641 215 Q395 264 343 472 L272 491 L340 720 L453 931 L388 1090 Z','M320 500 Q215 193 449 0 H823 Q1092 233 952 509 Q903 270 638 227 Q366 248 320 500Z']}
];
const palette=(hex,names)=>hex.split(' ').map((h,i)=>({hex:'#'+h,name:names.split('|')[i]}));
const lip=palette('e9a59b d87780 c84d61 bb313e a72133 761c37 d68a77 b46659 994043 a23360 72224d 4d182d','Pudra|Gül kurusu|Ahududu|Nar çiçeği|Yakut|Vişne|Tarçın|Karamel|Kiremit|Orkide|Mürdüm|Bordo');
const earth=palette('27191a 47302a 70452d 916045 b68155 382625 101018 162845 433452 3a4634 7b3f49 542137','Espresso|Kakao|Kestane|Fındık|Kumral|Koyu kahve|Gece siyahı|Lacivert|Ametist|Orman|Kızıl kahve|Patlıcan');
const product=(label,colors,finishes,size,power,base,tip)=>({label,colors,modes:finishes.split('|'),size,power,base,tip});
const products=[
 product('Fondöten',palette('ffe0ca f3cdb8 eaba9a e7ac89 d8a07c c68a66 b97750 a46549 915038 83462f 6f3928 49281b','Porselen|Fildişi|Açık bej|Buğday|Bal|Badem|Bronz|Amber|Kestane|Kakao|Mocha|Kahve'),'Mat|Doğal|Nemli',133,.53,3,'Alın, yanaklar ve çenede geniş geçişler yap.'),
 product('Allık',palette('ffaf9d f78e76 ee7255 d95a46 e65866 bf3d56 f892ad e56284 c34770 9f445e a3473a 813549','Kayısı|Şeftali|Mercan|Paprika|Karpuz|Nar|Bebek pembesi|Pembe|Gül|Dut|Kiremit|Bordo'),'Pudra|Saten|Işıltı',110,.66,1,'Elmacık kemiğinden şakaklara doğru sür.'),
 product('Kontür',palette('dcac8e c18f77 aa735b 925e42 844d36 763c26 a9775b 905946 784938 603729 4b2b20 371e19','Kum|Latte|Badem|Fındık|Bronz|Kestane|Vizon|Karamel|Kakao|Kahve|Espresso|Bitter'),'Yumuşak|Keskin',84,.55,3,'Elmacık kemiğinin altını ve burun kenarlarını gölgele.'),
 product('Aydınlatıcı',palette('fff9f1 fff0da ffe4af ffd478 f9ad74 d98d58 ffdeda ffbfaa f5a6ae e8c3ff d1e6fc b5ffed','İnci|Şampanya|Bal|Altın|Gün batımı|Bronz|Fildişi|Gül altın|Somon|Leylak|Ay ışığı|Opal'),'Doğal|Sedef|Simli',77,.62,1,'Yanakların üstüne, burun ucuna ve kaş altına dokun.'),
 product('Far',palette('f9d3a3 d59a56 b66d44 86412a 5d3329 342429 e39b95 c66b80 884260 613577 2b5469 33605a','Şampanya|Altın|Bakır|Tarçın|Kakao|Duman|Şeftali|Gül kurusu|Mürdüm|Mor|Safir|Zümrüt'),'Mat|Saten|Simli',55,.84,2,'Göz kapağında tonları üst üste geçir.'),
 product('Eyeliner',earth,'İnce|Kuyruklu|Grafik',39,.98,6,'Üst kirpik çizgisini içten dışa takip et.'),
 product('Maskara',earth,'Doğal|Hacim|Dramatik',55,.98,6,'Üst kirpiklerin üzerinden fırçayla geç.'),
 product('Kaş',earth,'Doğal|Belirgin',44,.69,1,'Kaşın çıkış yönünde hafifçe tara.'),
 product('Ruj',lip,'Mat|Saten|Parlak',54,.96,2,'Dudakların üzerinde fırçayı sürükle.'),
 product('Parlatıcı',palette('fff9f1 ffe0ce ffcdb6 f49d91 ef7d7c dc5863 fdbad5 f18dae e36b9a ac5a81 ba695c 944040','Şeffaf|Şampanya|Kayısı|Mercan|Şeker|Nar|Köpük|Sakız|Gül|Leylak|Nude|Vişne'),'Cam|Sedef|Simli',48,.85,0,'Dudağın ortasında ışığı yoğunlaştır.'),
 product('Saç',palette('211919 422221 743929 a4552e c78648 f6da94 591d38 983654 cb6d72 593c74 293958 28605c','Siyah|Çikolata|Kestane|Bakır|Karamel|Bal sarısı|Vişne|Bordo|Pembe|Mor|Gece mavisi|Petrol'),'Boya|Balyaj',136,.85,3,'Modeli seç, ardından rengi saç üzerinde gezdir.'),
 product('Küpe',palette('f4cd80 f5d7bb fffff0 9d202e 238368 284a89','Altın|Pembe altın|İnci|Yakut|Zümrüt|Safir'),'Halka|Damla|Avize',0,1,2,'Renk ve modeli seçerek iki kulağa tak.')
];
// Her randevuda ürün ve renk dizinleri birlikte saklanır.
const requests=[
 [0,'Akşam daveti','“Gözlerimde bakır tonları, yanaklarımda hafif bir sıcaklık olsun. Ahududu rujumu da unutma.”',[[8,2],[1,1],[4,2]]],
 [1,'Galeri açılışı','“Altın farla gözlerime ışık verelim. Keskin bir eyeliner ve vişne tonları çok hoşuma gider.”',[[4,1],[5,6],[8,5]]],
 [2,'Nikâh sabahı','“Işıltılı bir ten ve romantik pembe tonları istiyorum. İnci küpelerim de hazır.”',[[1,6],[3,1],[8,1],[11,2]]],
 [3,'Sahne gecesi','“Dramatik bir bakış ve yakut kırmızısı dudaklar hayal ediyorum.”',[[4,5],[6,6],[5,6],[8,4]]],
 [1,'Güneşli bir gün','“Sıcak mercan tonları, bronz bir ışıltı ve parlak dudaklar tam bana göre.”',[[1,2],[3,5],[9,3],[11,0]]],
 [0,'Moda çekimi','“Bakışlarım zümrüt tonlarıyla öne çıksın. Dudaklarımda karamel çok güzel olur.”',[[4,11],[7,1],[6,6],[8,7]]],
 [3,'Çiçek bahçesi','“Pembe allık, gül tonları ve hafif bir parlaklık istiyorum.”',[[1,7],[4,7],[9,8],[3,0]]],
 [2,'Kırmızı halı','“Bakır saçlarım ve nar çiçeği rujumla ışıldamak istiyorum.”',[[10,3],[8,3],[5,0],[4,3],[11,3]]]
];

// Eyelids, from the outer canthus to the inner corner, in the alternate pose.
const lids={
 defne:[[436,506,488,547,539,504,571,507],[837,506,786,543,749,505,704,507]],
 maya:[[403,550,466,594,506,554,552,555],[846,549,785,592,741,555,701,555]],
 lara:[[433,530,496,573,538,533,579,533],[858,530,793,571,759,533,716,532]],
 mina:[[436,563,491,592,532,568,569,565],[841,564,792,597,751,566,714,566]]
};

const crystals=palette('fff1d8 ffc455 ffabba e9545d 8a2257 a482ff b9f5ff 42c3d9 067f73 b8e756 ecebea ffffff','Şampanya|Altın|Pembe|Nar|Safir gül|Lavanta|Buz|Akuamarin|Zümrüt|Limon|Gümüş|Elmas');
products.push(
 product('Kapatıcı',products[0].colors,'İnce|Yoğun',51,.79,2,'Göz altındaki gölgeleri küçük dokunuşlarla yumuşat.'),
 product('Çil',earth,'Seyrek|Doğal|Yoğun',100,.65,3,'Burnun üstünden yanaklara doğru küçük çiller ekle.'),
 product('Lens',palette('7f5328 54352a a57d40 bda363 768950 397365 6fa5ab 354f72 5798c4 8b9cab 9684be 3b3a47','Bal|Kahve|Ela|Kehribar|Zeytin|Zümrüt|Turkuaz|Okyanus|Mavi|Gri|Menekşe|Antrasit'),'Doğal|Hareli',45,.94,5,'Gözler açıkken irisin üzerinde fırçayı gezdir.'),
 product('Dudak kalemi',lip,'Yumuşak|Net|Ombre',26,.9,8,'Dudak çizgisini takip et. Ombre için rujdan koyu bir ton seç.'),
 product('Sim',crystals,'Toz|Yıldız|Festival',46,.95,1,'Göz çevresine ve elmacık kemiğine ışıltı ekle.'),
 product('Alt kirpik',earth,'İnce|Hacim',42,.85,0,'Açık gözde alt kirpik çizgisini takip et.'),
 product('Kristal',crystals,'Damla|Yay|Serpme',67,1,11,'Gözün dış köşesine kristaller yerleştir.'),
 product('Toka',crystals.slice(0,6),'Sol|Sağ|Çift',0,1,0,'Saça taşlı toka tak. Renk ve yön seçebilirsin.')
);
const irises={
 defne:[[504,483,25,11],[772,482,25,11]],
 maya:[[481,527,26,12],[773,527,26,12]],
 lara:[[507,511,26,11],[790,511,26,11]],
 mina:[[508,542,26,12],[773,544,26,12]]
};
requests.push(
 [0,'Bahar portresi','“Çillerimi öne çıkaralım. Şeftali far ve ince bir kalemle doğal bir portre istiyorum.”',[[13,3],[4,6],[15,7],[9,2]]],
 [2,'Buz perisi','“Gümüş sim ve buz mavisi kristalleri denemek için sabırsızlanıyorum.”',[[4,10],[16,10],[18,6],[14,9],[9,0]]],
 [1,'Gece yarısı','“Mürdüm farla uzun alt kirpikleri çok seviyorum. Saçımda altın bir toka olsun.”',[[4,8],[17,6],[8,10],[19,1]]],
 [3,'Kır düğünü','“Taze ve dinlenmiş görünmek istiyorum. Ela lenslerim ve pembe tokamla uyumlu olsun.”',[[12,1],[1,0],[14,2],[8,6],[19,2]]]
);

faces.push(
 {key:'selin',name:'Selin',styles:['Klasik topuz','Katlı dalga'],axis:654,lip:[660,783],nose:[660,648],cheek:[474,635,837,632],ear:[364,693,938,688],
 lips:'M537 765 C572 768 623 737 646 748 Q662 754 682 746 C709 735 752 771 783 757 C762 772 744 812 704 823 Q664 837 619 825 C580 816 563 780 537 765Z',
 seam:'M537 765 C572 782 617 774 661 781 Q753 776 783 757',
 eye:[[452,509,487,472,533,477,584,508,546,504,503,525],[856,505,819,469,773,476,724,509,761,501,813,522]],
 brow:['M400 461 Q429 392 507 413 Q595 420 607 463 Q539 441 480 427 Q436 416 400 461','M697 456 Q709 424 808 403 Q864 391 902 454 Q862 410 817 418 Q746 437 697 456'],
 face:'M369 453 Q390 235 536 203 L676 213 Q844 140 933 450 L927 632 Q901 824 820 888 Q727 972 648 969 Q557 964 460 878 Q406 815 372 658Z',
 hair:['M313 571 Q126 266 418 0 H869 Q1098 181 987 527 L941 561 Q905 295 779 210 Q669 217 527 202 Q385 237 358 576Z','M74 1254 L135 954 Q252 552 195 275 Q216 69 421 0 H886 Q1091 168 1033 519 L1217 1254 L928 1254 L856 852 L937 738 L980 531 L936 481 Q808 118 653 217 Q432 164 361 440 L319 550 L376 728 L442 863 L411 1254Z']},
 {key:'ada',name:'Ada',styles:['Bakır dalga','Sıkı topuz'],axis:634,lip:[650,748],nose:[646,618],cheek:[462,592,810,582],ear:[362,629,901,619],
 lips:'M536 731 C562 736 599 694 631 706 Q649 714 667 706 C697 697 737 729 762 719 C740 741 731 780 690 790 Q648 802 608 790 C571 778 556 751 536 731Z',
 seam:'M536 731 Q592 745 650 744 Q739 740 762 719',
 eye:[[441,471,478,434,527,438,572,478,536,480,489,489],[825,467,784,432,743,436,699,478,742,468,786,492]],
 brow:['M391 419 Q420 358 481 369 Q578 377 590 426 Q547 399 482 389 Q436 374 391 419','M676 425 Q687 382 779 368 Q838 360 871 417 Q831 374 782 388 Q716 408 676 425'],
 face:'M357 435 Q370 197 545 133 Q671 92 770 160 Q906 235 906 459 L873 659 Q853 805 731 884 Q634 941 526 875 Q415 793 391 661Z',
 hair:['M71 1080 Q115 770 194 549 Q242 435 224 331 Q253 104 459 0 H851 Q1034 168 1020 403 L1063 685 L1254 1207 L910 1254 L830 848 L877 661 L954 487 L910 479 Q858 123 648 123 Q390 116 348 498 L290 466 L360 643 L445 826 L429 950 L262 1057Z','M318 450 Q357 110 449 95 L517 0 H764 L854 127 Q939 183 921 442 Q817 88 601 128 Q415 129 354 449Z']}
);
irises.selin=[[517,496,24,11],[789,493,24,11]];
irises.ada=[[505,462,24,10],[762,457,24,10]];
lids.selin=[[445,522,495,559,554,525,583,514],[854,520,811,554,761,526,721,512]];
lids.ada=[[439,481,479,516,539,479,572,480],[824,479,780,511,749,479,700,478]];
requests.splice(4,0,
 [4,'Yıldönümü','“Doğal çizgilerim kalsın. Sadece göz altlarımı aydınlatıp dudaklarımı belirginleştirelim.”',[[12,2],[15,8],[8,7],[11,0]]],
 [5,'Sonbahar düğünü','“Çillerimi seviyorum. Altın bir far, şeftali yanaklar ve bakır tonlarında bir ruj istiyorum.”',[[4,1],[1,1],[8,8],[19,1]]]
);
requests.push(
 [4,'Opera prömiyeri','“Klasik bir bordo ruj ve kahve eyeliner düşünüyorum. Takılarım yakut.”',[[8,11],[5,1],[6,0],[11,3]]],
 [5,'Kış galası','“Mor farı lavanta kristalleriyle denemek istiyorum. Dudaklarımda da gül tonları olsun.”',[[4,9],[18,5],[6,1],[8,1],[9,6]]]
);

// Optional commissions. Each pair specifies the extra product and finish.
const commissions=[
 [8,1],[5,1],[10,1],[6,2],[10,1],[10,1],[3,2],[6,1],
 [10,1],[5,1],[13,0],[18,1],[17,1],[10,1],[11,1],[18,2]
];
