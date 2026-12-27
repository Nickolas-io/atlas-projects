/* Fictional scenario fixtures. Provider payloads are intentionally simplified; not official schemas. */
(function(root,factory){const value=factory();if(typeof module==='object'&&module.exports)module.exports=value;else root.LeadFixtures=value;})(globalThis,function(){
  const person={name:'Jordan Example',email:'jordan@example.test'};
  const request={service:'Full interior detail',vehicle:'Sedan A',area:'in-area',urgency:'week',budgetCents:25000};
  const events={
    thumbtack:{source:'thumbtack',deliveryId:'d-tt-101',data:{negotiationID:'tt-101',customer:person,job:request,costCents:3200}},
    webMatch:{source:'website',deliveryId:'d-web-205',data:{id:'web-205',contact:{name:'Jordan Example',email:'JORDAN@example.test'},request,costCents:0}},
    newVehicle:{source:'website',deliveryId:'d-web-206',data:{id:'web-206',contact:person,request:{...request,vehicle:'SUV B',budgetCents:32000},costCents:0}},
    google:{source:'google',deliveryId:'d-google-301',data:{lead_id:'g-301',fields:{name:'Morgan Example',email:'morgan@example.test'},request:{service:'Exterior wash',vehicle:'Truck X',area:'in-area',urgency:'today',budgetCents:12500}}},
    googleMatch:{source:'google',deliveryId:'d-google-302',data:{lead_id:'g-302',fields:{name:'Casey Example',email:'casey@example.test'},request:{service:'Fleet wash',vehicle:'Fleet A',area:'in-area',urgency:'week',budgetCents:72000}}},
    meta:{source:'meta',deliveryId:'d-meta-401',data:{leadgen_id:'m-401',retrieved:{name:'Taylor Example',email:'taylor@example.test'},request:{service:'Paint decontamination',vehicle:'Coupe Y',area:'unknown',urgency:'flexible',budgetCents:30000}}},
    csv:{source:'csv',deliveryId:'d-csv-501',data:{row_id:'csv-501',name:'Reese Example',email:'reese@example.test',service:'Interior detail',vehicle:'Van Z',area:'in-area',urgency:'flexible',budgetCents:17500}},
    crm:{source:'crm',deliveryId:'d-crm-601',data:{opportunityId:'crm-601',contact:{name:'Casey Example',email:'casey@example.test'},request:{service:'Fleet wash',vehicle:'Fleet A',area:'in-area',urgency:'week',budgetCents:72000}}},
    prospect:{source:'manual',deliveryId:'d-manual-701',data:{id:'manual-701',contact:{name:'Fictional Fleet Co.',email:'fleet@example.test'},request:{service:'Recurring fleet wash',vehicle:'Fleet B',area:'in-area',urgency:'flexible',budgetCents:90000},intent:'prospect'}}
  };
  const seed=[
    {source:'website',deliveryId:'seed-1',data:{id:'seed-web-1',contact:{name:'Avery Sample',email:'avery@example.test'},request:{service:'Full interior detail',vehicle:'Compact A',area:'in-area',urgency:'today',budgetCents:23000}}},
    {source:'google',deliveryId:'seed-2',data:{lead_id:'seed-goog-2',fields:{name:'Blair Sample',email:'blair@example.test'},request:{service:'Exterior wash',vehicle:'SUV X',area:'in-area',urgency:'week',budgetCents:17500},costCents:1400}},
    {source:'thumbtack',deliveryId:'seed-3',data:{negotiationID:'seed-tt-3',customer:{name:'Drew Sample',email:'drew@example.test'},job:{service:'Full detail',vehicle:'Truck R',area:'in-area',urgency:'week',budgetCents:34000},costCents:4500}},
    {source:'meta',deliveryId:'seed-4',data:{leadgen_id:'seed-meta-4',retrieved:{name:'Emery Sample',email:'emery@example.test'},request:{service:'Interior detail',vehicle:'Sedan Q',area:'in-area',urgency:'flexible',budgetCents:19000},costCents:950}},
    {source:'csv',deliveryId:'seed-5',data:{row_id:'seed-csv-5',name:'Finn Sample',email:'finn@example.test',service:'Exterior wash',vehicle:'Van S',area:'out-of-area',urgency:'flexible',budgetCents:12000}}
  ];
  return {events,seed};
});