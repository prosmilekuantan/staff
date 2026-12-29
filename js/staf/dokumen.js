// Owner app › Lagi › Dokumen syarikat: tengok, muat turun, kongsi terus (js/dokumen.js). Tambah / ubah di Admin laptop.
V.dokumen = {async render() { page(bar('Dokumen syarikat', 'Tanda fail, kemudian Kongsi') + '<div class="view"><div id="dkBox" class="dkw"></div></div>'); DK.z = await dkP('dokSenarai'); dkLukis($('dkBox'), false); }};
