/* Galenario · videos de @santiagomed__ conectados a los temas.
   GXV: videos por tema. GXV_IG: los que se muestran en la pestaña Instagram.
   GXV_PROX: temas con video listo que todavía no se publica. */
(function(){
const R=c=>'https://www.instagram.com/santiagomed__/reel/'+c+'/';
const V={
 bomba:{t:'La bomba sodio-potasio explicada fácil',u:R('DhODOAjRUJ2')},
 defensas1:{t:'Defensas vs. virus (Ep. 1): piel, moco y cilios',u:R('DhO-rifM0KU')},
 dedos:{t:'¿Por qué truenan los dedos (y da artritis)?',u:R('DhOf0WpuvPl')},
 covid3:{t:'COVID-19 (Ep. 3): cómo se solucionó (vacunas y control)',u:R('DhMZPvrBPd9')},
 parpado:{t:'¿Por qué te tiembla el párpado?',u:R('DhL8be3tqxR')},
 tiroides:{t:'La tiroides explicada fácil (T3, T4 y calcitonina)',u:R('DhLYvdfhMU0')},
 covid2:{t:'COVID-19 (Ep. 2): cómo se expandió',u:R('DhJ14SBxbMG')},
 frio:{t:'¿El frío realmente te enferma o es un mito?',u:R('DhJWEFIB8aL')},
 mitosis:{t:'Mitosis vs. meiosis sin memorizar',u:R('DhI08WJh28h')},
 krebs:{t:'El ciclo de Krebs explicado',u:R('Df07v0JxTYL')}
};
window.GXV={
 'bomba-sodio-potasio':[V.bomba],
 'potencial-de-accion':[V.bomba],
 'inmunidad-innata':[V.defensas1],
 'huesos-mano':[V.dedos],
 'covid-19':[V.covid2,V.covid3],
 'anticuerpos-memoria':[V.covid3],
 'musculos-cara':[V.parpado],
 'hormonas-tiroideas':[V.tiroides],
 'disfuncion-tiroidea':[V.tiroides],
 'resfriado-comun':[V.frio],
 'ciclo-celular-mitosis':[V.mitosis],
 'respiracion-celular':[V.krebs]
};
window.GXV_IG=[V.bomba,V.defensas1,V.tiroides,V.mitosis,V.covid2,V.parpado];
window.GXV_PROX={
 'termorregulacion-fiebre':'22 de diciembre',
 'linfocitos-t':'23 de diciembre',
 'hemostasia':'23 de diciembre',
 'funcion-hepatica':'24 de diciembre'
};
})();
