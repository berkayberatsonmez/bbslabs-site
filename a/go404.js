// Tanınan /go/<marka> adresleri kendi klasöründen açılır. Buraya yalnız bilinmeyen ya da eski biçimli adres düşer.
if(/^\/go\/[a-z0-9]+\/?$/.test(location.pathname)){location.replace('/go.html?m='+location.pathname.split('/')[2]+'&'+location.search.slice(1));}
