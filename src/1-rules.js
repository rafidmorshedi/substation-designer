/* RULES: values that the standards give, with the place that each value comes from.
   A reference is "DOC|clause or table|PDF page (optional)". */
const B='https://www.endeavourenergy.com.au/media/Endeavour-Energy/ASP-Technical-Standards/';
const S1=B+'Standards/SDI---SUBSTATION-DESIGN-INSTRUCTION/',S2=B+'ASPStandards/SDI---SUBSTATION-DESIGN-INSTRUCTION/',E2=B+'ASPStandards/EDI---EARTHING-DESIGN-INSTRUCTION/';
const T0=B+'ASPStandards/ETS---EQUIPMENT-TECHNICAL-SPECIFICATION/',T6D=T0+'ETS0006---Power-Transformers---15MVA--25MVA-35MVA-45MVA-60MVA-and-120MVA/Power-Transformers--15MVA-25MVA-35MVA-45MVA-60MVA-and-120MVA/';
const DOCS={
SDI501:['SDI 501','Subtransmission network and zone substation configuration','Am 2, 22 Nov 2019',S1+'SDI501---Subtransmission-Network-and-Zone-Substation-Configuration/SDI-501-am2---Subtransmission-Network-and-Zone-Substation-Configuration/SDI-501-am2---Subtransmission-Network-and-Zone-Substation-Configuration.pdf','Transformers, busbars, circuit breakers, ratings, fault levels, batteries, auxiliary supply'],
SDI503:['SDI 503','Fire detection, control and suppression systems','Am 3',S2+'SDI503--Transmission-and-zone-substation-fire-detection-control-and-suppression-systems/SDI503--Transmission-and-zone-substation-fire-detection-control-and-suppression/SDI503--Transmission-and-zone-substation-fire-detection-control-and-suppression.pdf','Transformer separation and fire walls'],
SDI505:['SDI 505','Minimum design and construction requirements','Am 4, 2015',S1+'SDI505---Minimum-design-and-construction-requirements/SDI505-Minimum-design-and-construction-requirements/SDI505-Minimum-design-and-construction-requirements-for-transmission-and-zone-substations.pdf','Approval of deviations, engineering certificates'],
SDI510:['SDI 510','Major substation building design','Am 7',S1+'SDI510---Major-Substation-Building-Design/SDI-510---Major-Substation-Building-Design/SDI-510-am7---Major-Substation-Building-Design.pdf','Aisles, exits, loading dock, building provisions'],
SDI511:['SDI 511','Auxiliary AC supplies and switchgear','Am 4, 12 May 2016',S1+'SDI511---Auxiliary-AC-supplies-and-switchgear/SDI-511-am4---Auxiliary-AC-supplies-and-switchgear/SDI-511-am4---Auxiliary-AC-supplies-and-switchgear.pdf','Auxiliary transformer and backup supply'],
SDI514:['SDI 514','Access roads and driveways','Am 4, 2015',S1+'SDI514---Access-roads-and-driveways/SDI-514---Access-roads-and-driveways/SDI-514---Access-roads-and-driveways.pdf','Road and reserve widths'],
SDI515:['SDI 515','Drawings','Am 4',S2+'SDI515---Drawings/SDI-515-am4---Drawings/SDI-515-am4---Drawings.pdf','Title block, signatures, legends, list of drawings'],
SDI517:['SDI 517','Busbars and support insulators','Am 3, 2016',S1+'SDI517---Busbars-and-support-insulators/SDI-517-am3---Busbars-and-support-insulators/SDI-517-am3---Busbars-and-support-insulators.pdf','Tube sizes, spans, heat balance conditions'],
SDI518:['SDI 518','Support structures','Am 5, 2016',S1+'SDI518---Support-structures/SDI-518-am5---Support-structures/SDI-518-am5---Support-structures.pdf','Wind speed for busbars and structures'],
SDI520:['SDI 520','Lightning protection and insulation coordination','Am 4, 3 Aug 2020',S1+'SDI520---Lightning-protection-and-insulation-coordination/SDI-520---Lightning-protection-and-insulation-coordination/SDI-520---Lightning-protection-and-insulation-coordination.pdf','Rolling sphere, masts, surge arresters'],
SDI523:['SDI 523','Switchyard surfaces','',S1+'SDI523---Switchyard-surfaces/SDI-523---Switchyard-surfaces/SDI-523---Switchyard-surfaces.pdf','Crushed rock layer'],
SDI524:['SDI 524','Fencing and perimeter security','Am 6',S2+'SDI524--Fencing-and-perimeter-security-at-zone-and-transmission-substations-and-switching-stations/SDI524--Fencing-and-perimeter-security-at-zone-and-transmission-substations-and-switching-stations/SDI524--Fencing-and-perimeter-security-at-zone-and-transmission-substations-and-switching-stations.pdf','Fence height, gate width, clear strip beside the fence'],
SDI527:['SDI 527','Clearances','Am 5, 10 Sep 2019',S1+'SDI527---Clearances/SDI527---Clearances/SDI527---Clearances.pdf','Clearances, bay centres, busbar heights'],
SDI540:['SDI 540','Transformer oil containment','Am 5, 2015',S1+'SDI540---Transformer-oil-containment/SDI-540---Transformer-oil-containment/SDI-540---Transformer-oil-containment.pdf','Bund volume and typical oil volumes'],
EDI001:['EDI 001','Earthing design risk assessment','Am 1, 13 Feb 2017',E2+'EDI-001---Earthing-Design-Risk-Assessment/EDI-001-am1---Earthing-Design-Risk-Assessment/EDI-001-am1---Earthing-Design-Risk-Assessment.pdf','Touch and step voltage limits'],
PDI1000:['PDI 1000','Protection of high voltage plant','Am 3, 28 Jan 2025',B+'Standards/PDI---PROTECTION-DESIGN-INSTRUCTION/PDI1000---Protection-of-high-voltage-plant/PDI-1000---Protection-of-high-voltage-plant/PDI-1000---Protection-of-high-voltage-plant.pdf','Protection schemes, current transformers, settings'],
SDI526:['SDI 526','Design of substation secondary systems','Am 4, 1 Nov 2019',S1+'SDI526---Design-of-Substation-Secondary-Systems/SDI-526---Design-of-Substation-Secondary-Systems/SDI-526---Design-of-Substation-Secondary-Systems.pdf','Panels, control cables, cable schedule'],
SDI531:['SDI 531','Installation of conduits','Am 3, 27 May 2016',S1+'SDI531---Installation-of-conduits-in-transmission_zone-substations-and-switching-stations/SDI-531-am3---Installation-of-conduits-in-transmission_zone-substations-and-switching-stations/SDI-531-am3---Installation-of-conduits-in-transmission_zone-substations-and-switching-stations.pdf','Conduit sizes, fill and spares'],
D366066:['Drawing 366066','Control cable conduits, standard details','Rev A',S2+'SDI531---Installation-of-conduits-in-transmission_zone-substations-and-switching-stations/SDI-531-am3---Installation-of-conduits-in-transmission_zone-substations-and-switching-stations/366066---Standard-details-for-control-cable-conduits-within-substation-security-fenced-area.pdf','Trench profiles and pits'],
ADI0012:['ADI 0012','Substation automation systems','Am 1, 7 Mar 2018',B+'ASPStandards/ADI---AUTOMATION-DESIGN-INSTRUCTION/ADI0012---Substation-automation-systems/ADI0012---Substation-automation-systems/ADI0012---Substation-automation-systems.pdf','SCADA architecture and signals'],
ADI0005:['ADI 0005','Substation local area networks','Am 1, 28 Jan 2025',B+'ASPStandards/ADI---AUTOMATION-DESIGN-INSTRUCTION/ADI0005---Substation-Local-Area-Networks/ADI0005---Substation-Local-Area-Networks/ADI0005-am1---Substation-Local-Area-Networks.pdf','Network topology and cables'],
D365234:['Drawing 365234','Disconnector stand, typical','Rev A',T0+'ETS0007---33kV_66kV_132kV-outdoor-disconnectors-and-earthing-switches/ETS0007-am2---33kV_66kV_132kV-outdoor-disconnectors-and-earthing-switches/365234---Outdoor-substation---typical-disconnector-and-earth-switch-steelwork-stand-arrangement.pdf','Column spacing and base plates'],
D056374:['Drawing 056374','33/66 kV landing structure','Rev D',S2+'SDI518---Support-structures/SDI-518-am5---Support-structures/056374---Substation-2-Pole-Landing-Structure.pdf','Pole spacing and conductor tension'],
D243009:['Drawing 243009','132 kV landing structure','Rev D',S2+'SDI518---Support-structures/SDI-518-am5---Support-structures/243009---Substation-2-Pole-Loading-Structure.pdf','Pole spacing and conductor tension'],
ETS0022:['ETS 0022','Outdoor dead tank circuit breakers','Am 1, 3 Dec 2014',T0+'ETS0022--33kV-66kV-and-132kV-outdoor-dead-tank-circuit-breakers/ETS-0022--33kV-66kV-and-132kV-outdoor-dead-tank-circuit-breakers/ETS-0022--33kV-66kV-and-132kV-outdoor-dead-tank-circuit-breakers.pdf','Circuit breakers with built-in current transformers'],
G33:['Drawing 357328','33/11 kV transformer arrangement','Rev B',T6D+'357328--General-arrangement--3311kV-15MVA-25MVA-35-MVA-HV-cablebushings-and-LV-cable-box.pdf','Transformer envelope'],
G66:['Drawing 357331','66/11 kV transformer arrangement','Rev B',T6D+'357331--General-arrangement--6611kV-15MVA-25MVA-35-MVA-HV-bushings-and-LV-cable-box.pdf','Transformer envelope'],
G132:['Drawing 536523','132/11 kV, 45 MVA arrangement','Rev A',T6D+'536523--General-arrangement--13211kV-45MVA-HV-bushings-and-LV-cable-box-Attached-radiators.pdf','Transformer envelope'],
G22:['Drawing 536524','132/22 kV, 45 MVA arrangement','Rev A',T6D+'536524--General-arrangement--13222kV-45MVA-HV-bushings-and-LV-cable-box-Attached-radiators.pdf','Transformer envelope'],
G60:['Drawing 365353','132/33 kV, 60 MVA arrangement','',T6D+'365353--General-arrangement--1323311kV-60MVA-with-attached-radiator-and-HV-and-LV-bushings.pdf','Transformer plinth; radiator size scaled'],
G120:['Drawing 536525','132/33 kV, 120 MVA arrangement','Rev A',T6D+'536525--General-arrangement--1323311kV-120MVA-HV-bushings-and-LV-cable-box-Attached-radiators.pdf','Transformer envelope'],
EDI516:['EDI 516','Major substation earthing design','Am 1',E2+'EDI516--Major-substation-earthing-design-construct-and-commissioning/EDI516--Major-substation-earthing-design-construct-and-commissioning/EDI516--Major-substation-earthing-design-construct-and-commissioning.pdf','Earth grid conductor, depth, fault duty']};
const LIB='https://www.endeavourenergy.com.au/working-with-us/standards-forms-and-guides/standards';
const refParts=r=>{if(!r||!DOCS[r.split('|')[0]])return null;const[d,c,p]=r.split('|');return{text:DOCS[d][0]+(c?', '+c:''),url:DOCS[d][3]+(p?'#page='+p:'')}};

// SDI 501 Table 1: the 16 standard zone substation arrangements
const T1={'33/11':[[1,5],[2,15],[2,25],[3,25]],'66/11':[[1,5],[1,10],[2,15],[2,25],[3,25]],'132/11':[[1,15],[2,35],[3,35],[2,45],[3,45]],'132/22':[[2,45],[3,45]]};
// SDI 501 Table 2: feeder circuit breakers for each busbar section, at the ultimate stage
const T2={'11:5':[2],'11:10':[3],'11:15':[4],'11:25':[4,4,4],'11:35':[6,5,6],'11:45':[4,4,4,4,4,4],'22:45':[5,5,5]};
// SDI 501 Table 6: standard minimum impedance, pu on 100 MVA
const T6={'33/11':{5:1.43,15:.67,25:.67,35:.67},'66/11':{15:.67,25:.67,35:.67},'132/11':{35:.67,45:.67},'132/22':{45:.57},'132/33':{60:.27,120:.17}};
const ZGAP={'66/11:5':1.43,'66/11:10':1,'132/11:15':.67}; // not in Table 6: assumed
// SDI 527 Table 1 (mm)
const CL={11:{pe:160,pp:185,S:2615,H:2075,V:1515,c:510},22:{pe:280,pp:325,S:2750,H:2210,V:1650,c:1000},
33:{pe:320,pp:370,S:2790,H:2250,V:1690,c:1000,h1:3000,h2:3470,bay:10000,sec:10000},66:{pe:630,pp:725,S:3135,H:2595,V:2035,c:1500,h1:3300,h2:4200,bay:12500,sec:16000},132:{pe:1300,pp:1495,S:3870,H:3330,V:2770,c:2800,h1:4100,h2:6050,bay:15860,sec:20000}};
const SC={11:20,22:20,33:31.5,66:31.5,132:40};           // SDI 501 Table 10, equipment kA for 1 s
const LIWV={11:95,22:145,33:170,66:325,132:650};          // SDI 501 Table 10
const EDUTY={11:[20,1],22:[20,1],33:[25,1],66:[24,1],132:[31.5,.43]}; // EDI 516 Table 5-2, zone substations
const EDUTYS={33:[31.5,1],66:[31.5,1],132:[40,.43]};      // transmission substations
const SPH={33:27,66:28.5,132:33.7};                       // SDI 520 Table 11
const ARR={11:[9.09,7.27],22:[18.19,14.55],33:[27.28,21.82],66:[54.94,43.95],132:[109.88,87.9]}; // SDI 520 Table 4
const TUBE=[[80,4,9],[100,4,9],[100,8.7,6],[100,10,6],[125,6,10],[140,8,10]]; // SDI 517 Annexure 1: OD, wall, max span
const T8={33:[1250,2000,2500],66:[2000,2500,3150],132:[2000,2500,3150]};
const AMPS=[630,1000,1250,1600,2000,2500,3150];
// SDI 540 typical minimum oil volume (litres); others are assumed
const OIL={'33/11:25':15000,'66/11:25':20000,'66/11:35':22000,'132/33:120':43000};
const OILA={5:5000,10:8000,15:11000,25:20000,35:30000,45:38000,60:47000,120:43000};
// Assumed sizes. No standard that was read gives them. Replace them with vendor data.
const TXH={5:3.6,10:4,15:4.4,25:5,35:5.3,45:5.6,60:6.4,120:7.2},TXM={5:16,10:24,15:34,25:50,35:62,45:80,60:105,120:170}; // height m, mass t
// Transformer envelopes from the Endeavour arrangement drawings, metres from the tank centre:
// a HV side, b radiator side, l1 and l2 ends (l2 = LV cable box), TL x TW tank, bo bushing offset, bs bushing spacing
const TXG={'33/11':{a:2.025,b:3.36,l1:2.7,l2:3.38,TL:4.64,TW:2.13,bo:.6,bs:.59,r:'G33'},'66/11':{a:1.96,b:3.36,l1:3.7,l2:3.63,TL:4.64,TW:2.13,bo:.6,bs:1.2,r:'G66'},'132/11':{a:2.355,b:3.445,l1:5.65,l2:4.456,TL:5.24,TW:2.3,bo:.7,bs:2.76,r:'G132'},'132/22':{a:2.355,b:3.445,l1:5.65,l2:4.1,TL:5.24,TW:2.3,bo:.7,bs:2.76,r:'G22'},'132/33:60':{a:2.4,b:3.45,l1:3.145,l2:3.141,TL:5.68,TW:2.3,bo:.64,bs:1.888,r:'G60'},'132/33:120':{a:2.19,b:3.45,l1:4.89,l2:5.73,TL:6,TW:2.3,bo:.64,bs:1.89,r:'G120'}};
const txGeom=(pair,m)=>{const g=TXG[pair+':'+m]||TXG[pair],real=pair=='132/33'||(pair.startsWith('132')?m==45:m>=15),k=m<15?.8:1;return{...g,...(k<1?Object.fromEntries(['a','b','l1','l2','TL','TW'].map(q=>[q,g[q]*k])):{}),h:TXH[m],real}};
const STAND={33:[1.6,.4,.28,20],66:[1.6,.4,.28,20],132:[3.6,.5,.38,24]}; // drawing 365234: column spacing, base plate, hole spacing (m), bolt that fits the hole
const LAND={33:5.7,66:5.7,132:9.7},ATT={33:7.5,66:9.5,132:12.5};         // landing pole spacing; height of the crossarm (assumed)
const INS={33:.45,66:.8,132:1.4};                                         // insulator height, assumed
const CBD={33:[1.6,2.4,1.8,.6],66:[2.6,3.2,2.2,.6],132:[5.5,6.6,2.8,.7]};  // circuit breaker: mass t, pad size m, assumed
const SOIL={soft:['Soft clay',25,0,50],firm:['Firm clay',50,0,100],stiff:['Stiff clay',100,0,200],loose:['Loose sand',0,28,75],medium:['Medium dense sand',0,32,150]}; // cu kPa, friction angle, bearing kPa
const SHS=[[125,6],[150,6],[150,9],[200,6],[200,9],[250,9],[250,12.5],[300,12.5],[350,12.5],[400,16]];
const PXR={33:[1000,800,300],66:[2000,1000,500,300],132:[2000,1000,500,250]}; // PDI 1000 Tables 34 and 35: ratio taps
const EQ={33:2.2,66:3,132:4.4};
const PANEL={11:[.8,1.7],22:[.8,1.8],33:[1,2.2]};
const DEF={name:'Example zone substation',client:'',pair:'66/11',load:28,growth:2,years:20,sec:'N-1',nf:2,bus:'single',txcb:'auto',flt:15,ef:10,split:20,tclr:.5,rho:100,rock:3000,rain:150,sw:0,sd:0,afic:'no',coast:'no',future:'yes',wall2h:'yes',en:0,emva:25,pf:.95,sf:0,soil:'firm',comms:'dup',lkm:10,sps:'no',egen:'no'};
