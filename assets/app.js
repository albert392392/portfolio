(function(){
  var LS='pf_lang';
  var lang = 'en';
  try { lang = localStorage.getItem(LS) || 'en'; } catch(e) {}
  if(!T[lang]) lang = 'en';
  var $ = function(s,r){return (r||document).querySelector(s);};
  var el = function(t,c,h){var e=document.createElement(t); if(c)e.className=c; if(h!=null)e.innerHTML=h; return e;};
  var fmt = function(str){var a=arguments; return String(str).replace(/%(\d)/g,function(_,i){return a[+i];});};
  /* Persian digits for Persian view */
  var num = function(v){ return lang==='fa'
    ? String(v).replace(/[0-9]/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'[+d];})
    : String(v); };

  /* ---------- gallery builder ---------- */
  function gallery(ids, caps, cls){
    var g = el('div','gal '+(cls||'g2'));
    ids.forEach(function(id){
      var extra='';
      if(id.indexOf('bus-')===0) extra=' tall';
      else if(id.indexOf('-profile')>0 || id==='note') extra=' free';
      else if(id.indexOf('root-')===0) extra=' p43';
      var f = el('figure','shot'+extra);
      var im = el('img'); im.src=(id.indexOf('/')>=0?id:'assets/img/'+id+'.jpg'); im.alt=(caps&&caps[id])||id; im.loading='lazy';
      if(id==='n5-standee' || id==='n5-arrive-b'){ im.style.objectFit='contain'; im.style.background='#04070d'; }
      f.appendChild(im);
      if(caps&&caps[id]) f.appendChild(el('figcaption',null,caps[id]));
      f.addEventListener('click',function(){openLB(ids,id,caps);});
      g.appendChild(f);
    });
    return g;
  }
  function mechList(items){
    var g = el('div','grid2');
    items.forEach(function(m){
      var c = el('div','card');
      c.appendChild(el('h4',null,'<span style="color:var(--cy)">&#9657;</span> '+m.t));
      c.appendChild(el('p',null,m.d));
      c.querySelector('h4').style.cssText='font-size:15px;font-weight:700;margin-bottom:5px';
      c.querySelector('p').style.cssText='color:var(--tx2);font-size:13.6px';
      g.appendChild(c);
    });
    return g;
  }
  function chips(arr){
    var d = el('div','tags'); arr.forEach(function(t){ d.appendChild(el('i',null,t)); }); return d;
  }

  /* ---------- pages ---------- */
  function pageHome(t){
    var p = el('div');
    var hero = el('section','hero');
    var ph = el('div','ph','<img src="assets/img/me.jpg" alt="'+(lang==='fa'?'ایمان منصوری':'Iman Mansouri')+'">');
    var box = el('div');
    box.appendChild(el('h1',null,t.hero.name));
    box.appendChild(el('div','role',t.hero.role));
    box.appendChild(el('p','tag',t.hero.tag));
    var meta = el('div','meta'); t.hero.chips.forEach(function(c){meta.appendChild(el('span','chip',c));});
    box.appendChild(meta);
    var cta = el('div','cta');
    cta.innerHTML = '<a class="btn primary" href="#power">'+t.nav.power+'</a>'+
      '<a class="btn" href="#proj">'+t.hero.cta2+'</a>'+
      '<a class="btn" href="#monographs">'+t.nav.monographs+'</a>'+
      '<a class="btn" href="'+LINKS.telegram+'" target="_blank" rel="noopener">Telegram: @imanmansouri1 &#8599;</a>';
    box.appendChild(cta);
    hero.appendChild(ph); hero.appendChild(box); p.appendChild(hero);

    var st = el('div','stats');
    t.stats.forEach(function(s){ st.appendChild(el('div','stat','<b>'+s[0]+'</b><span>'+s[1]+'</span>')); });
    p.appendChild(st);

    p.appendChild(el('h2','sec',t.about.title+' <em>'+t.about.sub+'</em>'));
    p.appendChild(el('p','lead',t.about.p1));
    p.appendChild(el('p','lead',t.about.p2));
    var cards = el('div','grid2'); cards.style.marginTop='16px';
    t.about.cards.forEach(function(c){
      var d = el('div','card','<h3 style="font-size:16px;font-weight:700;color:var(--cy);margin-bottom:6px">'+c.t+'</h3><p style="color:var(--tx2);font-size:14px">'+c.d+'</p>');
      cards.appendChild(d);
    });
    p.appendChild(cards);
    return p;
  }

  /* ---------- 16-PROJECT SHOWCASE WITH CATEGORY FILTERS ---------- */
  var currentCat = 'all';
  function pageProj(t){
    var pr = t.proj, p = el('div');
    p.appendChild(el('h2','sec',pr.title+' <em>'+pr.sub+'</em>'));

    /* category filter bar */
    var frow = el('div','pfilters');
    var cats = [
      {k:'all',l:pr.filterAll},
      {k:'ai',l:pr.filterAI},
      {k:'multimodal',l:pr.filterMulti},
      {k:'enterprise',l:pr.filterEnt},
      {k:'systems',l:pr.filterSys},
      {k:'games',l:pr.filterGames}
    ];

    var listHost = el('div','plist');

    function renderList(){
      listHost.innerHTML = '';
      var filtered = pr.items.filter(function(it){
        return currentCat === 'all' || it.cat === currentCat;
      });

      filtered.forEach(function(it){
        var c = el('article','pcard');

        /* header */
        var hdr = el('div','pcard-hdr');
        var tbox = el('div');
        tbox.appendChild(el('div','pcard-title',it.name));
        tbox.appendChild(el('div','pcard-role',it.role));
        hdr.appendChild(tbox);

        if(it.badgeText){
          var bclass = it.badge || 'priv';
          hdr.appendChild(el('span','pbadge '+bclass, it.badgeText));
        }
        c.appendChild(hdr);

        /* desc */
        c.appendChild(el('p','lead',it.desc));

        /* architecture highlights */
        if(it.arch && it.arch.length){
          var abox = el('div','pcard-arch');
          var archHdr = lang==='fa' ? 'نکات کلیدی معماری و پیاده‌سازی:' : (lang==='de' ? 'Wichtige Architektur-Highlights:' : (lang==='es' ? 'Puntos Clave de Arquitectura:' : 'Key Architectural Highlights:'));
          abox.appendChild(el('b',null,archHdr));
          var ul = el('ul');
          it.arch.forEach(function(a){ ul.appendChild(el('li',null,a)); });
          abox.appendChild(ul);
          c.appendChild(abox);
        }

        /* tech chips */
        if(it.tags && it.tags.length) c.appendChild(chips(it.tags));

        /* actions */
        var act = el('div','pcard-actions');
        if(it.link && LINKS[it.link]){
          var btnTxt = pr.btnLive;
          if(it.link === 'antigravity' || it.link === 'copilot') btnTxt = pr.btnCode;
          else if(it.link === 'parsa') btnTxt = (lang==='fa' ? 'دانلود از کافه‌بازار (Cafe Bazaar)' : 'Download on Cafe Bazaar');
          var la = el('a','btn primary', btnTxt+' &#8599;');
          la.href = LINKS[it.link]; la.target='_blank'; la.rel='noopener';
          act.appendChild(la);
        }
        var vsec = it.vsec || (it.id==='neon'?'neonrun':((it.id==='archer'||it.id==='bus'||it.id==='villa')?'commercial':((it.id==='lango'||it.id==='german')?'nitrolango':null)));
        if(vsec){
          var va = videoLink(t, vsec);
          act.appendChild(va);
        }
        if(act.children.length) c.appendChild(act);

        /* live demo credentials box if present */
        if(it.demo){
          var dbox = el('div','pcard-demo');
          dbox.appendChild(el('div','pcard-demo-title', it.demo.title));
          var drow = el('div','pcard-demo-row');
          var copyTxt = lang==='fa' ? 'کپی' : (lang==='de' ? 'Kopieren' : (lang==='es' ? 'Copiar' : 'Copy'));
          var copiedTxt = lang==='fa' ? 'کپی شد ✓' : (lang==='de' ? 'Kopiert ✓' : (lang==='es' ? 'Copiado ✓' : 'Copied ✓'));
          function makeCredPill(lbl, val){
            var wrap = el('span','pcard-cred');
            wrap.appendChild(el('span','pcard-cred-lbl', lbl+':'));
            var code = el('code','pcard-cred-val', val);
            code.dir = 'ltr';
            wrap.appendChild(code);
            var cb = el('button','pcard-cred-copy', copyTxt);
            cb.type = 'button';
            cb.addEventListener('click', function(){
              if(navigator.clipboard && navigator.clipboard.writeText){
                navigator.clipboard.writeText(val).catch(function(){});
              }
              cb.textContent = copiedTxt;
              setTimeout(function(){ cb.textContent = copyTxt; }, 1600);
            });
            wrap.appendChild(cb);
            return wrap;
          }
          drow.appendChild(makeCredPill(it.demo.userLabel, it.demo.user));
          drow.appendChild(makeCredPill(it.demo.passLabel, it.demo.pass));
          dbox.appendChild(drow);
          c.appendChild(dbox);
        }

        /* gallery if present */
        var pimgs = it.images || (typeof IMG !== 'undefined' && IMG[it.id]);
        if(pimgs && pimgs.length){
          c.appendChild(gallery(pimgs, t.honors.caps, pimgs.length>2?'g3':'g2'));
        }

        listHost.appendChild(c);
      });
      reveal();
    }

    cats.forEach(function(cat){
      var btn = el('button','pfilter-btn'+(cat.k===currentCat?' on':''), cat.l);
      btn.addEventListener('click',function(){
        currentCat = cat.k;
        frow.querySelectorAll('.pfilter-btn').forEach(function(b){ b.classList.remove('on'); });
        btn.classList.add('on');
        renderList();
      });
      frow.appendChild(btn);
    });

    p.appendChild(frow);
    p.appendChild(listHost);
    renderList();
    return p;
  }

  /* ---------- UNIVERSALSYSTEM AI FACTORY ---------- */
  function pageSys(t){
    var s = t.sys, p = el('div');
    p.appendChild(el('h2','sec',s.title+' <em>'+s.sub+'</em>'));
    p.appendChild(el('p','lead',s.intro));

    /* 6 KPIs */
    var k = el('div','kpis');
    s.kpis.forEach(function(x){ k.appendChild(el('div','kpi','<b>'+num(x[0])+'</b><span>'+x[1]+'</span>')); });
    p.appendChild(k);

    /* Real verification console screenshot (localized per language) */
    var dashKey = 'us-dash-' + (['fa','en','de','es'].indexOf(lang)>=0 ? lang : 'en');
    var f = el('figure','shot free');
    var im = el('img'); im.src='assets/img/'+dashKey+'.jpg'; im.alt=s.dashCap; im.loading='lazy';
    f.appendChild(im); f.appendChild(el('figcaption',null,s.dashCap));
    f.addEventListener('click',function(){ var caps={}; caps[dashKey]=s.dashCap; openLB([dashKey],dashKey,caps); });
    p.appendChild(f);

    /* 4 Microservice Clusters */
    if(s.clusters && s.clusters.length){
      p.appendChild(el('h3','sub',s.svcTitle+' &mdash; <span style="font-size:13px;font-weight:400;color:var(--tx3)">'+s.svcSub+'</span>'));
      s.clusters.forEach(function(cl){
        var cdiv = el('div','sys-cluster');
        var chdr = el('div','sys-cluster-hdr');
        chdr.appendChild(el('h4',null,cl.title));
        if(cl.sub) chdr.appendChild(el('span',null,cl.sub));
        cdiv.appendChild(chdr);

        var sgrid = el('div','sys-grid');
        cl.services.forEach(function(srv){
          var scard = el('div','sys-card');
          var stop = el('div','sys-card-top');
          stop.appendChild(el('span','sys-card-name',srv.name));
          if(srv.port) stop.appendChild(el('span','sys-card-port',srv.port));
          scard.appendChild(stop);
          if(srv.role) scard.appendChild(el('div','sys-card-role',srv.role));
          scard.appendChild(el('div','sys-card-desc',srv.desc));
          sgrid.appendChild(scard);
        });
        cdiv.appendChild(sgrid);
        p.appendChild(cdiv);
      });
    } else if(s.svc) {
      p.appendChild(el('h3','sub',s.svcTitle+' &mdash; <span style="font-size:13px;font-weight:400;color:var(--tx3)">'+s.svcSub+'</span>'));
      var g = el('div','svc');
      SVCKEYS.forEach(function(key){ if(s.svc[key]) g.appendChild(el('div',null,'<b>'+key+'</b>'+s.svc[key])); });
      p.appendChild(g);
    }

    /* Key Architectural Capabilities / Pillars */
    if(s.pillars && s.pillars.length){
      p.appendChild(el('h3','sub',s.capTitle));
      p.appendChild(mechList(s.pillars));
    } else if(s.caps && s.caps.length){
      p.appendChild(el('h3','sub',s.capTitle));
      p.appendChild(mechList(s.caps));
    }

    p.appendChild(el('div','note',s.why));
    return p;
  }

  /* ---------- MULTIMODAL HUB ---------- */
  function pageMultimodal(t){
    var m = t.multimodal, p = el('div');
    p.appendChild(el('h2','sec',m.title+' <em>'+m.sub+'</em>'));
    p.appendChild(el('p','lead',m.intro));

    /* KPIs */
    if(m.kpis && m.kpis.length){
      var mk = el('div','kpis');
      m.kpis.forEach(function(x){ mk.appendChild(el('div','kpi','<b>'+num(x[0])+'</b><span>'+x[1]+'</span>')); });
      p.appendChild(mk);
    }

    /* Multimodal Pipelines */
    if(m.pipelines && m.pipelines.length){
      m.pipelines.forEach(function(pipe){
        var c = el('div','pipe-card');
        var hdr = el('div','pipe-hdr');
        var tbox = el('div');
        tbox.appendChild(el('div','pipe-title',pipe.title));
        if(pipe.role) tbox.appendChild(el('div','pipe-role',pipe.role));
        hdr.appendChild(tbox);

        if(pipe.badges && pipe.badges.length){
          var bwrap = el('div','pipe-badges');
          pipe.badges.forEach(function(b){
            var bcls = 'pipe-badge' + (b.type ? ' '+b.type : '');
            bwrap.appendChild(el('span', bcls, b.text));
          });
          hdr.appendChild(bwrap);
        }
        c.appendChild(hdr);

        c.appendChild(el('p','lead',pipe.desc));

        /* Step-by-step Flow */
        if(pipe.steps && pipe.steps.length){
          var flow = el('div','pipe-flow');
          pipe.steps.forEach(function(st, idx){
            var sc = el('div','pipe-step');
            sc.appendChild(el('div','pipe-step-num', (lang==='fa'?'گام '+(idx+1):'Step '+(idx+1))));
            sc.appendChild(el('div','pipe-step-title', st.title));
            sc.appendChild(el('div','pipe-step-desc', st.desc));
            flow.appendChild(sc);
          });
          c.appendChild(flow);
        }

        /* Architecture highlights */
        if(pipe.arch && pipe.arch.length){
          var abox = el('div','pcard-arch');
          abox.appendChild(el('b',null,lang==='fa'?'نکات کلیدی معماری و زیرساخت:':'Architectural Highlights & Runtime Guarantees:'));
          var ul = el('ul');
          pipe.arch.forEach(function(a){ ul.appendChild(el('li',null,a)); });
          abox.appendChild(ul);
          c.appendChild(abox);
        }

        if(pipe.tags && pipe.tags.length) c.appendChild(chips(pipe.tags));

        /* Actions / Links */
        var act = el('div','pcard-actions');
        if(pipe.link && LINKS[pipe.link]){
          var la = el('a','btn primary', (lang==='fa'?'مشاهده پلتفرم زنده':'Open Live Platform')+' &#8599;');
          la.href = LINKS[pipe.link]; la.target='_blank'; la.rel='noopener';
          act.appendChild(la);
        }
        if(pipe.vsec){
          act.appendChild(videoLink(t, pipe.vsec));
        }
        if(act.children.length) c.appendChild(act);

        p.appendChild(c);
      });
    } else if(m.cards && m.cards.length){
      var grid = el('div','grid2'); grid.style.marginTop='20px';
      m.cards.forEach(function(c){
        var card = el('div','card');
        card.appendChild(el('h3',null,c.title)).style.cssText='font-size:17px;font-weight:800;color:var(--cy);margin-bottom:8px';
        card.appendChild(el('p','lead',c.desc));
        grid.appendChild(card);
      });
      p.appendChild(grid);
    }

    /* Comparison Table */
    if(m.table){
      p.appendChild(el('h3','sub',m.table.title));
      var tw = el('div','table-wrap');
      var tb = el('table','tech-table');
      var thead = el('thead');
      var trh = el('tr');
      m.table.headers.forEach(function(h){ trh.appendChild(el('th',null,h)); });
      thead.appendChild(trh);
      tb.appendChild(thead);

      var tbody = el('tbody');
      m.table.rows.forEach(function(row){
        var tr = el('tr');
        row.forEach(function(cell, ci){
          tr.appendChild(el('td',null, ci===0 ? '<b>'+cell+'</b>' : cell));
        });
        tbody.appendChild(tr);
      });
      tb.appendChild(tbody);
      tw.appendChild(tb);
      p.appendChild(tw);
    }

    return p;
  }

  /* ---------- 5-POINT EMPIRICAL VERIFICATION GATE ---------- */
  function pageGate(t){
    var g = t.gate, p = el('div');
    p.appendChild(el('h2','sec',g.title+' <em>'+g.sub+'</em>'));
    p.appendChild(el('p','lead',g.intro));

    var gw = el('div','gate-wrap');
    g.points.forEach(function(pt){
      var card = el('div','gate-card');
      card.innerHTML = '<h4><span class="gate-num">'+num(pt.num)+'</span> '+pt.t+'</h4><p>'+pt.d+'</p>';
      gw.appendChild(card);
    });
    p.appendChild(gw);
    return p;
  }

  /* ---------- NEON RUN ---------- */
  function pageNeon(t){
    var n = t.neon, p = el('div');
    p.appendChild(el('span','badge',n.badge));
    p.appendChild(el('h2','sec',n.title+' <em>'+n.sub+'</em>'));
    p.appendChild(el('p','lead',n.intro));
    p.appendChild(gallery(IMG.neon, n.caps, 'g2'));
    p.appendChild(videoLink(t,'neonrun'));
    p.appendChild(el('h3','sub',n.mechTitle+' &mdash; <span style="font-size:13px;font-weight:400;color:var(--tx3)">'+n.mechSub+'</span>'));
    p.appendChild(mechList(n.mech));
    var two = el('div','grid2'); two.style.marginTop='18px';
    var m1 = el('div','card','<h3 style="font-size:16px;font-weight:700;margin-bottom:6px">'+n.modesTitle+'</h3>');
    var ul = el('ul','list'); n.modes.forEach(function(x){ul.appendChild(el('li',null,x));}); m1.appendChild(ul);
    var m2 = el('div','card','<h3 style="font-size:16px;font-weight:700;margin-bottom:6px">'+n.platTitle+'</h3>');
    var ul2 = el('ul','list'); n.plat.forEach(function(x){ul2.appendChild(el('li',null,x));}); m2.appendChild(ul2);
    two.appendChild(m1); two.appendChild(m2); p.appendChild(two);
    p.appendChild(el('div','note',n.status));
    return p;
  }

  /* video link pointer */
  function videoLink(t, secId){
    var sec = null;
    VD.forEach(function(s){ if(s.id===secId) sec=s; });
    var n = sec ? sec.videos.length : 0;
    var d = el('div','vlink');
    d.innerHTML = '<span>&#9654;</span> '+t.videos.title+' &mdash; '+num(n)+'&nbsp;'+(lang==='fa'?'ویدیو':(lang==='de'?'Videos':'videos'));
    d.addEventListener('click',function(){ go('videos'); setTimeout(function(){
      var h=document.getElementById('vsec-'+secId); if(h) h.scrollIntoView({behavior:'smooth',block:'start'});
    },60); });
    return d;
  }

  /* ---------- HONORS ---------- */
  function pageHonors(t){
    var h = t.honors, p = el('div');
    p.appendChild(el('h2','sec',h.title+' <em>'+h.sub+'</em>'));

    var c1 = el('div','card');
    var badgeRow = el('div');
    badgeRow.style.cssText = 'display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px';
    badgeRow.appendChild(el('span','badge o','Negative Five'));
    if (h.n5badge) {
      var nb = el('span','badge',h.n5badge);
      nb.style.cssText = 'background:linear-gradient(92deg,#d97706,#dc2626);color:#fff;font-weight:700;margin-bottom:8px';
      badgeRow.appendChild(nb);
    }
    c1.appendChild(badgeRow);

    c1.appendChild(el('h3',null,h.n5t)).style.cssText='font-size:18px;font-weight:800;margin:4px 0 8px;line-height:1.5';
    c1.appendChild(el('p','lead',h.n5));

    if (h.talentBoxTitle) {
      var tb = el('div');
      tb.style.cssText = 'margin-top:16px;background:rgba(34,211,238,0.06);border:1px solid rgba(34,211,238,0.3);border-radius:12px;padding:16px 18px';
      var tbHdr = el('div');
      tbHdr.style.cssText = 'display:flex;align-items:center;gap:8px;color:var(--cy);font-weight:800;font-size:15.5px;margin-bottom:8px';
      tbHdr.innerHTML = '<span style="font-size:20px">🎖️</span><span>' + h.talentBoxTitle + '</span>';
      tb.appendChild(tbHdr);
      var tbDesc = el('p');
      tbDesc.style.cssText = 'color:var(--tx2);font-size:13.8px;line-height:1.8;margin:0';
      tbDesc.innerHTML = h.talentBoxDesc;
      tb.appendChild(tbDesc);
      c1.appendChild(tb);
    }

    p.appendChild(c1);
    p.appendChild(gallery(IMG.event, h.caps, 'g3'));
    p.appendChild(videoLink(t,'event'));

    p.appendChild(el('h3','sub',h.socialT));
    p.appendChild(el('div','quote', h.quote + '<small>'+h.quoteWho+'</small>'));
    var g3 = el('div','grid3'); g3.style.marginTop='14px';
    h.social.forEach(function(s){
      var d = el('div','card','<h4 style="font-size:15.5px;font-weight:700;margin-bottom:5px">'+s.t+'</h4><p style="color:var(--tx2);font-size:13.6px">'+s.d+'</p>');
      var a = el('a','btn','Instagram &#8599;'); a.href=LINKS[s.link]; a.target='_blank'; a.rel='noopener';
      a.style.cssText='margin-top:10px;font-size:12.5px;padding:8px 14px'; d.appendChild(a); g3.appendChild(d);
    });
    p.appendChild(g3);
    p.appendChild(gallery(IMG.social, h.caps, 'g3'));

    var c2 = el('div','card'); c2.style.marginTop='20px';
    c2.appendChild(el('span','badge g','Game Dojo'));
    c2.appendChild(el('h3',null,h.dojoT)).style.cssText='font-size:18px;font-weight:800;margin:4px 0 6px';
    c2.appendChild(el('p','lead',h.dojo));
    var a2 = el('a','btn','gamedojo.ir &#8599;'); a2.href=LINKS.dojo; a2.target='_blank'; a2.rel='noopener'; a2.style.marginTop='10px';
    c2.appendChild(a2);
    p.appendChild(c2);
    p.appendChild(gallery(IMG.dojo, h.caps, 'g3'));

    /* --- Education & Formal Certifications (Image 2 + Faravin 2021 C++) --- */
    if (h.edu && h.edu.length) {
      p.appendChild(el('h3','sub',h.eduT));
      if (h.eduIntro) p.appendChild(el('p','lead',h.eduIntro));
      var eg = el('div','grid2'); eg.style.marginTop='14px';
      h.edu.forEach(function(item){
        var ec = el('div','card');
        var top = el('div');
        top.style.cssText = 'display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;margin-bottom:8px';
        var title = el('h4',null,item.title);
        title.style.cssText = 'font-size:16px;font-weight:800;color:var(--tx1);margin:0;flex:1;min-width:200px';
        top.appendChild(title);
        if (item.badge) {
          var b = el('span','badge '+(item.badgeColor||'b'), item.badge);
          b.style.marginBottom='0';
          top.appendChild(b);
        }
        ec.appendChild(top);

        if (item.org) {
          var org = el('div',null,item.org);
          org.style.cssText = 'color:var(--cy);font-size:13.5px;font-weight:600;margin-bottom:8px';
          ec.appendChild(org);
        }

        var desc = el('p',null,item.desc);
        desc.style.cssText = 'color:var(--tx2);font-size:13.5px;line-height:1.75;margin:0 0 12px';
        ec.appendChild(desc);

        if (item.skills && item.skills.length) {
          var skRow = el('div');
          skRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px';
          item.skills.forEach(function(sk){
            var skSpan = el('span',null,sk);
            skSpan.style.cssText = 'background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:6px;font-size:11.5px;padding:3px 8px;color:var(--tx2)';
            skRow.appendChild(skSpan);
          });
          ec.appendChild(skRow);
        }
        eg.appendChild(ec);
      });
      p.appendChild(eg);
    }

    p.appendChild(el('h3','sub',h.kidT));
    p.appendChild(el('p','lead',h.kid));
    p.appendChild(gallery(IMG.kid, h.caps, 'g3'));
    return p;
  }

  /* ---------- VIDEO ARCHIVE & ULTRA-FAST WEB STREAMING PLAYER ---------- */
  function fmtTime(sec){
    sec = Math.max(0, Math.floor(sec||0));
    var m = Math.floor(sec/60), s = sec%60;
    return m+':'+(s<10?'0':'')+s;
  }
  function fmtMB(b){ return (b/1048576).toFixed(0)+' MB'; }

  var currentPlayingVideo = null;

  function buildPlayer(t, v){
    var wrap = el('div','vplayer');
    var stage = el('div','vstage');
    var a = document.createElement('video');
    a.playsInline = true;
    a.setAttribute('playsinline','');
    a.preload = 'none'; /* Instant page load: zero bandwidth consumed until user plays */
    a.controls = false;
    a.className = 'vel on';
    if(v.poster) a.poster = v.poster;
    stage.appendChild(a);

    var spin = el('div','vspin', t.videos.loading);
    stage.appendChild(spin);
    wrap.appendChild(stage);

    function setSpin(on){ spin.style.display = on ? 'flex' : 'none'; }
    setSpin(false);

    var videoSrc = v.src || (v.parts && v.parts[0] ? v.parts[0].u : '');

    var bar = el('div','vbar');
    var btn = el('button','vplay','&#9654;');
    var track = el('div','vtrack','<i></i>');
    var fill = track.querySelector('i');
    var tlabel = el('span','vtime','0:00 / ' + num(v.dur || '0:00'));
    var full = el('button','vfull','&#9974;');
    bar.appendChild(btn); bar.appendChild(track); bar.appendChild(tlabel);
    bar.appendChild(full);
    wrap.appendChild(bar);

    function update(){
      var curTime = a.currentTime || 0;
      var totalDur = a.duration || 0;
      if (!totalDur && v.seconds) totalDur = v.seconds;
      var pct = totalDur > 0 ? (curTime / totalDur) * 100 : 0;
      fill.style.width = Math.min(100, Math.max(0, pct)) + '%';
      var dText = totalDur > 0 ? fmtTime(totalDur) : (v.dur || '0:00');
      tlabel.textContent = num(fmtTime(curTime) + ' / ' + dText);
      btn.innerHTML = (a.paused || a.ended) ? '&#9654;' : '&#10074;&#10074;';
    }

    function togglePlay(){
      if (!a.src) {
        setSpin(true);
        a.src = videoSrc;
        a.load();
      }
      if (currentPlayingVideo && currentPlayingVideo !== a) {
        currentPlayingVideo.pause();
      }
      if (a.paused || a.ended) {
        currentPlayingVideo = a;
        a.play().catch(function(){});
      } else {
        a.pause();
      }
    }

    a.addEventListener('timeupdate', update);
    a.addEventListener('play', function(){ update(); setSpin(false); });
    a.addEventListener('pause', update);
    a.addEventListener('waiting', function(){ setSpin(true); });
    a.addEventListener('playing', function(){ setSpin(false); });
    a.addEventListener('canplay', function(){ setSpin(false); });
    a.addEventListener('ended', function(){ update(); setSpin(false); });

    btn.addEventListener('click', function(ev){ ev.stopPropagation(); togglePlay(); });
    stage.addEventListener('click', function(ev){ if(ev.target===spin) return; togglePlay(); });

    full.addEventListener('click', function(ev){
      ev.stopPropagation();
      if(document.fullscreenElement) document.exitFullscreen();
      else if(stage.requestFullscreen) stage.requestFullscreen();
      else if(a.webkitEnterFullscreen) a.webkitEnterFullscreen();
    });

    track.addEventListener('click', function(ev){
      ev.stopPropagation();
      var r = track.getBoundingClientRect();
      var x = (ev.clientX - r.left) / r.width;
      if (document.documentElement.dir === 'rtl') x = 1 - x;
      x = Math.max(0, Math.min(1, x));
      var totalDur = a.duration || v.seconds || 0;
      if (!a.src) {
        a.src = videoSrc;
        a.load();
      }
      if (totalDur > 0) {
        a.currentTime = x * totalDur;
      }
    });

    var meta = el('div','vmeta');
    meta.innerHTML =
      '<span><b>'+t.videos.title+':</b> '+num(v.dur)+'</span>'+
      (v.bytes?'<span><b>'+(lang==='fa'?'حجم':(lang==='de'?'Größe':'Size'))+':</b> '+num(fmtMB(v.bytes))+'</span>':'');
    wrap.appendChild(meta);
    return wrap;
  }

  function pageVideos(t){
    var p = el('div');
    p.appendChild(el('h2','sec',t.videos.title+' <em>'+t.videos.sub+'</em>'));
    p.appendChild(el('p','lead',t.videos.intro));

    var jump = el('div','vjump');
    VD.forEach(function(s){
      var a = el('a',null,s.nav[lang] || s.title[lang]);
      a.href='#videos';
      a.addEventListener('click',function(ev){ ev.preventDefault();
        document.getElementById('vsec-'+s.id).scrollIntoView({behavior:'smooth',block:'start'}); });
      jump.appendChild(a);
    });
    p.appendChild(jump);

    VD.forEach(function(s){
      var sec = el('section','vsec'); sec.id = 'vsec-'+s.id;
      sec.appendChild(el('div','skick',s.kicker[lang]));
      sec.appendChild(el('h3','sub',s.title[lang])).style.marginTop='2px';
      sec.appendChild(el('p','lead',s.intro[lang]));
      s.videos.forEach(function(v){
        var c = el('article','vcard');
        c.appendChild(el('h4',null,v.title[lang]));
        c.appendChild(buildPlayer(t,v));
        c.appendChild(el('p','vdesc',v.desc[lang]));
        c.appendChild(chips(v.tags[lang]));
        sec.appendChild(c);
      });
      p.appendChild(sec);
    });
    return p;
  }

  /* ---------- MONOGRAPHS TAB (74 ORIGINAL R&D TREATISES) ---------- */
  var monoActiveCat = 'all';
  var monoSearchQuery = '';
  var monoCurrentIdx = 0;
  var monoFilteredList = [];
  var monoViewMode = 'cards';
  var monoExpandedIds = {};

  function closeMonoModal(){
    var m = document.getElementById('monoModal');
    if(m){ m.style.display='none'; document.body.style.overflow=''; }
  }

  function getCatLabel(c, l){
    if(l === 'fa' || !c) return c;
    var map = {
      'هوش مصنوعی و مدل‌های زبانی': {
        en: 'AI & Language Models',
        de: 'KI & Sprachmodelle',
        es: 'IA y Modelos de Lenguaje'
      },
      'معماری سیستم و زیرساخت': {
        en: 'Systems Architecture & Infra',
        de: 'Systemarchitektur & Infrastruktur',
        es: 'Arquitectura de Sistemas e Infra'
      },
      'فلسفه هوش، نبوغ و علوم': {
        en: 'Philosophy of Intelligence',
        de: 'Philosophie der Intelligenz',
        es: 'Filosofía de la Inteligencia'
      },
      'آینده شغلی و بازار کار مدرن': {
        en: 'Career & High Agency',
        de: 'Karriere & High Agency',
        es: 'Carrera y Alta Agencia'
      },
      'نرم‌افزار، کدنویسی و ابزارها': {
        en: 'Software, Code & Tools',
        de: 'Software, Code & Tools',
        es: 'Software, Código y Herramientas'
      },
      'سخت‌افزار، بازی‌سازی و گرافیک': {
        en: 'Hardware, Edge & Graphics',
        de: 'Hardware, Edge & Grafik',
        es: 'Hardware, Borde y Gráficos'
      }
    };
    return (map[c] && map[c][l]) || c;
  }

  function stepMonoModal(delta){
    if(!monoFilteredList || monoFilteredList.length===0) return;
    monoCurrentIdx = (monoCurrentIdx + delta + monoFilteredList.length) % monoFilteredList.length;
    renderMonoModalContent(monoFilteredList[monoCurrentIdx]);
  }


  function getMonoField(field, l){
    if(!field) return '';
    if(typeof field === 'string') return field;
    return field[l] || field['en'] || field['fa'] || '';
  }

  function getMonoTags(field, l){
    if(!field) return [];
    if(Array.isArray(field)) return field;
    return field[l] || field['en'] || field['fa'] || [];
  }

  function getMonoPhoto(field, l){
    if(!field) return null;
    if(Array.isArray(field)) return field[0] || null;
    if(typeof field === 'object'){
      return field[l] || field['en'] || field['fa'] || null;
    }
    return null;
  }

  function countMonoWords(txt, fallback){
    var w = (txt || '').trim().split(/\s+/).filter(Boolean).length;
    return w > 0 ? w : (fallback || 50);
  }

  function formatMonoRichText(rawText){
    var html = '';
    var paragraphs = (rawText || '').split('\n').filter(function(p){ return p.trim().length > 0; });
    paragraphs.forEach(function(p){
      var trimmed = p.trim();
      var safe = trimmed.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      safe = safe.replace(/(https?:\/\/[^\s<)]+)/g, '<a href="$1" target="_blank" rel="noopener" class="en">$1</a>');
      var isBullet = safe.indexOf('•') === 0 || safe.indexOf('-') === 0 || safe.indexOf('*') === 0 || safe.indexOf('▪️') === 0;
      var isNumberedHdr = safe.length < 115 && /^([۱-۹0-9]+[\.\)]|1️⃣|2️⃣|3️⃣|4️⃣|۱️⃣|۲️⃣|۳️⃣|۴️⃣)/.test(trimmed) && trimmed.indexOf('http') < 0 && trimmed.length < 95;
      var isColonHdr = trimmed.length < 90 && (trimmed.slice(-1) === ':' || trimmed.slice(-1) === '؛') && trimmed.indexOf('http') < 0;
      if(isBullet){
        html += '<p class="mono-bullet">' + safe + '</p>';
      } else if(isColonHdr || isNumberedHdr){
        html += '<h4 class="mono-subhdr">' + safe + '</h4>';
      } else {
        html += '<p>' + safe + '</p>';
      }
    });
    return html;
  }

  function renderMonoModalContent(item){
    var m = document.getElementById('monoModal');
    if(!m || !item) return;
    var body = m.querySelector('.mono-modal-body');
    if(!body) return;
    var t = T[lang].monographs;

    var curTitle = getMonoField(item.title, lang);
    var curCategory = getMonoField(item.category, lang);
    var curFullText = getMonoField(item.full_text, lang);
    var curTags = getMonoTags(item.tags, lang);
    var curPhoto = getMonoPhoto(item.photos, lang);
    var curWords = countMonoWords(curFullText, item.word_count);

    var minRead = Math.max(1, Math.ceil(curWords / 130));
    var html = '';

    html += '<div class="mono-modal-hdr">';
    html += '<div class="mono-badges">';
    html += '<span class="mono-badge cat">' + (curCategory || '') + '</span>';
    html += '<span class="mono-badge id">R&amp;D #' + num(item.id) + '</span>';
    html += '<span class="mono-badge time">⏱ ' + num(minRead) + ' ' + t.minRead + '</span>';
    html += '<span class="mono-badge words">' + num(curWords) + ' ' + t.words + '</span>';
    html += '</div>';
    html += '<h2 class="mono-modal-title">' + curTitle + '</h2>';
    html += '</div>';

    if(curPhoto){
      html += '<div class="mono-modal-diagram">';
      html += '<figure class="mono-diagram-fig" data-photo="' + curPhoto + '">';
      html += '<img src="' + curPhoto + '" alt="' + curTitle.replace(/"/g, '&quot;') + '" loading="lazy">';
      html += '<figcaption>📐 ' + t.attachedDiagram + ' &middot; <span class="mono-zoom-hint">' + t.clickToEnlarge + ' ↗</span></figcaption>';
      html += '</figure>';
      html += '</div>';
    }

    html += '<div class="mono-modal-text">' + formatMonoRichText(curFullText) + '</div>';

    if(curTags && curTags.length > 0){
      html += '<div class="mono-modal-tags"><span class="mono-tags-label">' + t.tagsLabel + ':</span>';
      curTags.forEach(function(tg){
        html += '<span class="mono-tag">#' + tg + '</span>';
      });
      html += '</div>';
    }

    html += '<div class="mono-modal-nav">';
    html += '<button class="btn mono-prev-btn">‹ ' + t.prev + '</button>';
    html += '<span class="mono-modal-counter">' + num(monoCurrentIdx + 1) + ' / ' + num(monoFilteredList.length) + '</span>';
    html += '<button class="btn mono-next-btn">' + t.next + ' ›</button>';
    html += '</div>';

    body.innerHTML = html;

    var fig = body.querySelector('.mono-diagram-fig');
    if(fig){
      fig.addEventListener('click', function(){
        var p = fig.getAttribute('data-photo');
        var caps = {};
        caps[p] = curTitle;
        openLB([p], p, caps);
      });
    }

    var prevBtn = body.querySelector('.mono-prev-btn');
    if(prevBtn) prevBtn.addEventListener('click', function(){ stepMonoModal(-1); });

    var nextBtn = body.querySelector('.mono-next-btn');
    if(nextBtn) nextBtn.addEventListener('click', function(){ stepMonoModal(1); });
  }

  function openMonoModal(idx, list){
    monoFilteredList = list || [];
    monoCurrentIdx = idx;
    var m = document.getElementById('monoModal');
    if(!m) return;
    renderMonoModalContent(monoFilteredList[monoCurrentIdx]);
    m.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  function pageMonographs(t){
    var p = el('div', 'page-monographs');
    var tm = t.monographs;

    p.appendChild(el('h2', 'sec', tm.title + ' <em>' + tm.sub + '</em>'));
    p.appendChild(chips(tm.chips));
    if(tm.originBanner){
      p.appendChild(el('div', 'note mono-origin-banner', tm.originBanner));
    }

    var bar = el('div', 'mono-toolbar');
    
    var searchWrap = el('div', 'mono-search-wrap');
    var searchIcon = el('span', 'mono-search-icon', '🔍');
    var searchInput = el('input', 'mono-search-input');
    searchInput.type = 'text';
    searchInput.placeholder = tm.searchPlaceholder;
    searchInput.value = monoSearchQuery;
    var clearBtn = el('button', 'mono-search-clear', '×');
    clearBtn.style.display = monoSearchQuery ? 'block' : 'none';

    searchWrap.appendChild(searchIcon);
    searchWrap.appendChild(searchInput);
    searchWrap.appendChild(clearBtn);
    bar.appendChild(searchWrap);

    var pills = el('div', 'mono-pills');
    var catDefs = [
      { k: 'all', l: tm.filterAll },
      { k: 'ai', l: tm.filterAI },
      { k: 'sys', l: tm.filterSys },
      { k: 'sci', l: tm.filterSci },
      { k: 'career', l: tm.filterCareer },
      { k: 'code', l: tm.filterCode },
      { k: 'hw', l: tm.filterHw }
    ];

    catDefs.forEach(function(cd){
      var btn = el('button', 'mono-pill' + (cd.k === monoActiveCat ? ' on' : ''), cd.l);
      btn.addEventListener('click', function(){
        monoActiveCat = cd.k;
        Array.prototype.forEach.call(pills.querySelectorAll('.mono-pill'), function(b){ b.classList.remove('on'); });
        btn.classList.add('on');
        applyFilterAndRender();
      });
      pills.appendChild(btn);
    });
    bar.appendChild(pills);
    p.appendChild(bar);

    var counterBar = el('div', 'mono-counter-bar');
    var counterInfo = el('div', 'mono-counter-info');
    var viewToggleBtn = el('button', 'btn mono-view-toggle' + (monoViewMode === 'full' ? ' on' : ''),
      monoViewMode === 'full' ? (tm.viewCompactCards || 'Compact View') : (tm.viewFullInline || 'Full Inline View'));
    counterBar.appendChild(counterInfo);
    counterBar.appendChild(viewToggleBtn);
    p.appendChild(counterBar);

    var grid = el('div', 'mono-grid' + (monoViewMode === 'full' ? ' full-mode' : ''));
    p.appendChild(grid);

    viewToggleBtn.addEventListener('click', function(){
      monoViewMode = (monoViewMode === 'full' ? 'cards' : 'full');
      viewToggleBtn.classList.toggle('on', monoViewMode === 'full');
      viewToggleBtn.textContent = monoViewMode === 'full' ? (tm.viewCompactCards || 'Compact View') : (tm.viewFullInline || 'Full Inline View');
      grid.classList.toggle('full-mode', monoViewMode === 'full');
      applyFilterAndRender();
    });

    var rawData = window.MONOGRAPHS_DATA || [];

    function matchesCategory(item, catKey){
      if(catKey === 'all') return true;
      var c = (getMonoField(item.category, 'fa') + ' ' + getMonoField(item.category, 'en')).toLowerCase();
      if(catKey === 'ai') return c.indexOf('هوش مصنوعی') >= 0 || c.indexOf('ai') >= 0 || c.indexOf('intelligence') >= 0;
      if(catKey === 'sys') return c.indexOf('معماری سیستم') >= 0 || c.indexOf('system') >= 0 || c.indexOf('infrastructure') >= 0;
      if(catKey === 'sci') return c.indexOf('فلسفه هوش') >= 0 || c.indexOf('philosophy') >= 0 || c.indexOf('science') >= 0;
      if(catKey === 'career') return c.indexOf('آینده شغلی') >= 0 || c.indexOf('career') >= 0 || c.indexOf('agency') >= 0;
      if(catKey === 'code') return c.indexOf('نرم‌افزار') >= 0 || c.indexOf('software') >= 0 || c.indexOf('tooling') >= 0;
      if(catKey === 'hw') return c.indexOf('سخت‌افزار') >= 0 || c.indexOf('hardware') >= 0 || c.indexOf('graphic') >= 0;
      return true;
    }

    function applyFilterAndRender(){
      var q = (monoSearchQuery || '').trim().toLowerCase();
      var filtered = rawData.filter(function(item){
        if(!matchesCategory(item, monoActiveCat)) return false;
        if(!q) return true;
        var idStr = String(item.id);
        var curTitle = getMonoField(item.title, lang).toLowerCase();
        var curText = getMonoField(item.full_text, lang).toLowerCase();
        var curCat = getMonoField(item.category, lang).toLowerCase();
        var curTags = getMonoTags(item.tags, lang).join(' ').toLowerCase();

        return curTitle.indexOf(q) >= 0 ||
               curText.indexOf(q) >= 0 ||
               curCat.indexOf(q) >= 0 ||
               curTags.indexOf(q) >= 0 ||
               idStr.indexOf(q) >= 0 ||
               ('#' + idStr).indexOf(q) >= 0;
      });

      monoFilteredList = filtered;
      counterInfo.innerHTML = fmt(tm.showingCount, '<b>' + num(filtered.length) + '</b>', '<b>' + num(rawData.length) + '</b>');

      grid.innerHTML = '';
      if(filtered.length === 0){
        grid.appendChild(el('div', 'mono-empty', tm.noResults));
        return;
      }

      filtered.forEach(function(item, idx){
        var isFull = (monoViewMode === 'full') || !!monoExpandedIds[item.id];
        var card = el('article', 'mono-card' + (isFull ? ' expanded' : ''));

        var curTitle = getMonoField(item.title, lang);
        var curCategory = getMonoField(item.category, lang);
        var curFullText = getMonoField(item.full_text, lang);
        var curTags = getMonoTags(item.tags, lang);
        var curPhoto = getMonoPhoto(item.photos, lang);
        var curWords = countMonoWords(curFullText, item.word_count);
        var minRead = Math.max(1, Math.ceil(curWords / 130));

        var top = el('div', 'mono-card-top');
        top.innerHTML = '<span class="mono-badge cat">' + (curCategory || '') + '</span>' +
                        '<span class="mono-card-meta">' + (tm.cardBadge ? tm.cardBadge + ' &middot; ' : '') + '#' + num(item.id) + ' &middot; ' + num(curWords) + ' ' + tm.words + ' &middot; ⏱ ' + num(minRead) + ' ' + tm.minRead + '</span>';
        card.appendChild(top);

        var h3 = el('h3', 'mono-card-title', curTitle);
        card.appendChild(h3);

        if(curPhoto){
          var thumb = el('div', 'mono-card-thumb' + (isFull ? ' full-thumb' : ''));
          var img = el('img');
          img.src = curPhoto;
          img.alt = curTitle;
          img.loading = 'lazy';
          var badge = el('span', 'mono-thumb-badge', '📐 ' + tm.attachedDiagram);
          thumb.appendChild(img);
          thumb.appendChild(badge);
          thumb.addEventListener('click', function(ev){
            ev.stopPropagation();
            var caps = {};
            caps[curPhoto] = curTitle;
            openLB([curPhoto], curPhoto, caps);
          });
          card.appendChild(thumb);
        }

        if(isFull){
          var fullDiv = el('div', 'mono-inline-fulltext mono-modal-text', formatMonoRichText(curFullText));
          card.appendChild(fullDiv);
        } else {
          var cleanFlat = (curFullText || '').replace(/\s+/g, ' ').trim();
          var snippetText = cleanFlat.length > 210 ? cleanFlat.slice(0, 210) + '...' : cleanFlat;
          card.appendChild(el('p', 'mono-card-snippet', snippetText));
        }

        if(curTags && curTags.length > 0){
          var tagWrap = el('div', 'mono-card-tags');
          curTags.forEach(function(tg){
            tagWrap.appendChild(el('span', 'mono-tag', '#' + tg));
          });
          card.appendChild(tagWrap);
        }

        var actions = el('div', 'mono-card-actions');
        if(monoViewMode !== 'full'){
          var expBtn = el('button', 'btn mono-expand-btn', isFull ? (tm.collapseInline || 'Collapse ▴') : (tm.expandInline || 'Expand Full Text ▾'));
          expBtn.addEventListener('click', function(){
            monoExpandedIds[item.id] = !monoExpandedIds[item.id];
            applyFilterAndRender();
          });
          actions.appendChild(expBtn);
        }
        var btn = el('button', 'btn primary mono-read-btn', tm.readMore + ' →');
        btn.addEventListener('click', function(){
          openMonoModal(idx, filtered);
        });
        actions.appendChild(btn);
        card.appendChild(actions);

        grid.appendChild(card);
      });
    }

    searchInput.addEventListener('input', function(){
      monoSearchQuery = searchInput.value;
      clearBtn.style.display = monoSearchQuery ? 'block' : 'none';
      applyFilterAndRender();
    });

    clearBtn.addEventListener('click', function(){
      monoSearchQuery = '';
      searchInput.value = '';
      clearBtn.style.display = 'none';
      searchInput.focus();
      applyFilterAndRender();
    });

    applyFilterAndRender();
    return p;
  }

  /* ---------- lightbox ---------- */
  var lbIds=[], lbIdx=0, lbCaps={};
  function openLB(ids,id,caps){
    lbIds=ids; lbIdx=ids.indexOf(id); lbCaps=caps||{};
    renderLB(); $('#lb').classList.add('on'); document.body.style.overflow='hidden';
  }
  function lbPath(id){ return id.indexOf('/')>=0 ? id : 'assets/img/'+id+'.jpg'; }
  function renderLB(){
    var id=lbIds[lbIdx];
    $('#lb img').src=lbPath(id);
    $('#lb .cap').textContent=lbCaps[id]||'';
    $('#lb .prev').style.display = lbIds.length>1?'block':'none';
    $('#lb .next').style.display = lbIds.length>1?'block':'none';
  }
  function closeLB(){ $('#lb').classList.remove('on'); document.body.style.overflow=''; }
  function stepLB(d){ lbIdx=(lbIdx+d+lbIds.length)%lbIds.length; renderLB(); }

  /* ---------- UNIFIED AI POWER (DUAL-AUDIENCE SYNERGY PAGE) ---------- */
  var pwAudienceMode = 'both';
  function pagePower(t){
    var pw = t.power, p = el('div');
    p.appendChild(el('h2','sec',pw.title+' <em>'+pw.sub+'</em>'));
    p.appendChild(el('p','lead',pw.intro));

    /* IP & Blueprint Confidentiality Shield */
    var sh = el('div','pw-shield');
    sh.innerHTML = '<div class="pw-shield-ico">🔒</div><div><div class="pw-shield-title">'+pw.shieldTitle+'</div><div class="pw-shield-desc">'+pw.shieldDesc+'</div></div>';
    p.appendChild(sh);

    /* KPIs */
    var k = el('div','kpis');
    pw.kpis.forEach(function(x){ k.appendChild(el('div','kpi','<b>'+num(x[0])+'</b><span>'+x[1]+'</span>')); });
    p.appendChild(k);

    /* 4-Ring Black-Box Synergy Map */
    p.appendChild(el('h3','sub',pw.synergyTitle+' &mdash; <span style="font-size:13px;font-weight:400;color:var(--tx3)">'+pw.synergySub+'</span>'));
    var sgrid = el('div','pw-synergy-grid');
    pw.synergy.forEach(function(s){
      var c = el('div','pw-syn-card');
      c.innerHTML =
        '<div class="pw-syn-top"><span class="pw-syn-title">'+s.title+'</span><span class="pw-syn-badge">'+s.badge+'</span></div>'+
        '<div class="pw-syn-sub">'+s.systems+'</div>'+
        '<div class="pw-syn-plain">'+s.plain+'</div>'+
        '<div class="pw-syn-tech">'+s.tech+'</div>';
      sgrid.appendChild(c);
    });
    p.appendChild(sgrid);

    /* Interactive Dual-Audience Mode Switcher */
    p.appendChild(el('h3','sub',pw.scenTitle+' &mdash; <span style="font-size:13px;font-weight:400;color:var(--tx3)">'+pw.scenSub+'</span>'));
    var tbar = el('div','pw-toggle-bar');
    tbar.appendChild(el('span','pw-toggle-lbl', pw.modeLabel));
    var modes = [
      { k: 'both', l: pw.modeBoth },
      { k: 'plain', l: pw.modePlain },
      { k: 'tech', l: pw.modeTech }
    ];
    var scenHost = el('div','pw-scenarios');

    function renderScenarios(){
      scenHost.innerHTML = '';
      pw.scenarios.forEach(function(sc, idx){
        var card = el('article','pw-scen');
        var hdr = el('div','pw-scen-hdr');
        hdr.appendChild(el('div','pw-scen-title','<span class="pw-scen-num">'+num(idx+1)+'</span><span>'+sc.title+'</span>'));
        var sp = el('div','pw-scen-systems');
        sc.systems.forEach(function(sysName){ sp.appendChild(el('span','pw-sys-pill',sysName)); });
        hdr.appendChild(sp);
        card.appendChild(hdr);

        var cols = el('div','pw-dual-cols'+(pwAudienceMode==='both'?'':' single'));
        if(pwAudienceMode === 'both' || pwAudienceMode === 'plain'){
          var pPane = el('div','pw-pane pw-pane-plain');
          pPane.innerHTML =
            '<div class="pw-pane-hd">🌍 '+pw.plainBadge+'</div>'+
            '<div>'+sc.plainExplain+'</div>'+
            '<div class="pw-ex-box"><strong>'+pw.exampleLabel+':</strong> '+sc.plainExample+'</div>';
          cols.appendChild(pPane);
        }
        if(pwAudienceMode === 'both' || pwAudienceMode === 'tech'){
          var tPane = el('div','pw-pane pw-pane-tech');
          tPane.innerHTML =
            '<div class="pw-pane-hd">⚙ '+pw.techBadge+'</div>'+
            '<div>'+sc.techExplain+'</div>'+
            '<div class="pw-ex-box"><strong>'+pw.techExampleLabel+':</strong> '+sc.techExample+'</div>';
          cols.appendChild(tPane);
        }
        card.appendChild(cols);
        card.appendChild(el('div','pw-proof-strip','✓ '+sc.proof));
        scenHost.appendChild(card);
      });
    }

    modes.forEach(function(m){
      var b = el('button','pw-mode-btn'+(m.k===pwAudienceMode?' on':''), m.l);
      b.type = 'button';
      b.setAttribute('data-pw-mode', m.k);
      b.addEventListener('click', function(){
        pwAudienceMode = m.k;
        tbar.querySelectorAll('.pw-mode-btn').forEach(function(x){ x.classList.remove('on'); });
        b.classList.add('on');
        renderScenarios();
      });
      tbar.appendChild(b);
    });
    p.appendChild(tbar);
    p.appendChild(scenHost);
    renderScenarios();

    /* Security & IP Confidentiality Pillars */
    p.appendChild(el('h3','sub',pw.secTitle+' &mdash; <span style="font-size:13px;font-weight:400;color:var(--tx3)">'+pw.secSub+'</span>'));
    var secGrid = el('div','pw-sec-grid');
    pw.security.forEach(function(sec){
      var sc = el('div','pw-sec-card');
      sc.innerHTML = '<h4>🛡 '+sec.t+'</h4><p>'+sec.d+'</p>';
      secGrid.appendChild(sc);
    });
    p.appendChild(secGrid);

    p.appendChild(el('div','note',pw.closing));
    return p;
  }

  /* ---------- tabs & router ---------- */
  var PAGES = {
    home: pageHome,
    power: pagePower,
    proj: pageProj,
    monographs: pageMonographs,
    sys: pageSys,
    multimodal: pageMultimodal,
    gate: pageGate,
    neon: pageNeon,
    honors: pageHonors,
    videos: pageVideos
  };
  var ICONS = {
    home: '◆',
    power: '✦',
    proj: '▤',
    monographs: '📚',
    sys: '⚙',
    multimodal: '⚡',
    gate: '🛡',
    neon: '▶',
    honors: '★',
    videos: '▷'
  };
  var current='home';

  function stopAllVideos(){
    Array.prototype.forEach.call(document.querySelectorAll('video'),function(v){
      try{ v.pause(); v.removeAttribute('src'); v.load(); }catch(e){}
    });
  }

  function render(){
    var t=T[lang];
    document.documentElement.lang=lang;
    document.documentElement.dir=t.dir;
    if (current === 'monographs' && t.monographs && t.monographs.pageTitle) {
      document.title = t.monographs.pageTitle;
    } else {
      document.title = (lang === 'fa' ? 'ایمان منصوری — معمار سیستم و مهندس هوش مصنوعی چندحالته' : (lang === 'de' ? 'Iman Mansouri — Systemarchitekt & Ingenieur für multimodale KI' : (lang === 'es' ? 'Iman Mansouri — Arquitecto de Sistemas e Ingeniero de IA Multimodal' : 'Iman Mansouri — Architect & Multimodal AI Engineer')));
    }

    var brandSpan = document.querySelector('.brand span');
    if (brandSpan) {
      brandSpan.textContent = (lang === 'fa' ? 'ایمان منصوری' : 'Iman Mansouri');
    }
    var brandImg = document.querySelector('.brand img');
    if (brandImg) {
      brandImg.alt = (lang === 'fa' ? 'ایمان منصوری' : 'Iman Mansouri');
    }

    var row=$('#tabrow'); row.innerHTML='';
    Object.keys(PAGES).forEach(function(k){
      var b=el('button',(k===current?'on':''),'<i>'+ICONS[k]+'</i>'+t.nav[k]);
      b.setAttribute('data-k',k);
      b.addEventListener('click',function(){ go(k); });
      row.appendChild(b);
    });

    var host=$('#pages');
    stopAllVideos();
    host.innerHTML='';
    var pg=el('div','page on'); pg.appendChild(PAGES[current](t)); host.appendChild(pg);

    /* world-class footer with active social & platform links */
    $('#footer').innerHTML =
      '<div class="footer-socials">' +
        '<a class="fs-btn" href="'+LINKS.mail+'">✉ Email</a>' +
        '<a class="fs-btn" href="'+LINKS.telegram+'" target="_blank" rel="noopener">✈ Telegram (@imanmansouri1)</a>' +
        '<a class="fs-btn" href="'+LINKS.youtube+'" target="_blank" rel="noopener">▶ YouTube (@iman_albert_6606moderngeek)</a>' +
        '<a class="fs-btn" href="'+LINKS.instagram+'" target="_blank" rel="noopener">📷 Instagram (@albert.net01)</a>' +
        '<a class="fs-btn" href="'+LINKS.github+'" target="_blank" rel="noopener">🐙 GitHub (albert392392)</a>' +
        '<a class="fs-btn" href="'+LINKS.antigravity+'" target="_blank" rel="noopener">⭐ antigravity-scroll-unpin</a>' +
      '</div>' +
      '<div>&copy; '+new Date().getFullYear()+' '+(lang==='fa'?'ایمان منصوری':'Iman Mansouri')+' &middot; '+t.footer+'</div>';

    Array.prototype.forEach.call(document.querySelectorAll('.langs button'),function(b){
      b.classList.toggle('on', b.getAttribute('data-l')===lang);
    });
    reveal();
  }

  function go(k){
    if(!PAGES[k]) k='home';
    var changed = (current!==k);
    current=k;
    if(location.hash.slice(1)!==k) history.replaceState(null,'','#'+k);
    render();
    if(changed) window.scrollTo({top:0,behavior:'auto'});
  }
  function setLang(l){ if(!T[l])return; lang=l; try{localStorage.setItem(LS,l);}catch(e){} render(); }

  function reveal(){
    var els=document.querySelectorAll('.card,.pcard,.shot,.stat,.kpi,.quote,.note,.svc div,.vcard,.gate-card');
    if(!('IntersectionObserver'in window)){return;}
    var io=new IntersectionObserver(function(en){
      en.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} });
    },{rootMargin:'300px 0px 300px 0px'});
    Array.prototype.forEach.call(els,function(e,i){ e.classList.add('reveal'); e.style.transitionDelay=Math.min(i%8*40,320)+'ms'; io.observe(e); });
    setTimeout(function(){ Array.prototype.forEach.call(els,function(e){ e.classList.add('in'); }); },900);
  }

  document.addEventListener('DOMContentLoaded',function(){
    Array.prototype.forEach.call(document.querySelectorAll('.langs button'),function(b){
      b.addEventListener('click',function(){ setLang(b.getAttribute('data-l')); });
    });
    var monoM = document.getElementById('monoModal');
    if(monoM){
      var mx = monoM.querySelector('.mono-modal-x');
      var mb = monoM.querySelector('.mono-modal-backdrop');
      if(mx) mx.addEventListener('click', closeMonoModal);
      if(mb) mb.addEventListener('click', closeMonoModal);
    }
    document.addEventListener('keydown',function(e){
      var mm = document.getElementById('monoModal');
      if(mm && mm.style.display !== 'none'){
        if(e.key === 'Escape') closeMonoModal();
        if(e.key === 'ArrowRight') stepMonoModal(lang === 'fa' ? -1 : 1);
        if(e.key === 'ArrowLeft') stepMonoModal(lang === 'fa' ? 1 : -1);
      }
    });
    $('#lb .x').addEventListener('click',closeLB);
    $('#lb .prev').addEventListener('click',function(){stepLB(-1);});
    $('#lb .next').addEventListener('click',function(){stepLB(1);});
    $('#lb').addEventListener('click',function(e){ if(e.target.id==='lb') closeLB(); });
    document.addEventListener('keydown',function(e){
      if(!$('#lb').classList.contains('on'))return;
      if(e.key==='Escape')closeLB(); if(e.key==='ArrowRight')stepLB(1); if(e.key==='ArrowLeft')stepLB(-1);
    });
    window.addEventListener('hashchange',function(){ go(location.hash.slice(1)||'home'); });
    go(location.hash.slice(1)||'home');
  });
})();
