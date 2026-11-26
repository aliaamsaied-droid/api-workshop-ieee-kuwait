// The flow strip makes each stage of a live request visible to learners.
const steps=[...document.querySelectorAll('#flow li')], state=document.querySelector('#flow-state');let latestUser=null;
function flow(n,label){steps.forEach((x,i)=>x.classList.toggle('active',i<n));state.textContent=label}
function message(id,text,ok=false){const e=document.querySelector(id);e.textContent=text;e.style.color=ok?'#187855':''}
const pretty=x=>JSON.stringify(x,null,2);
document.querySelector('#fetch-user').addEventListener('click',async e=>{
 const b=e.currentTarget;b.disabled=true;b.textContent='Loading profile…';message('#get-message','Sending GET request…');flow(1,'Button clicked');
 try{
  await new Promise(r=>setTimeout(r,180));flow(2,'GET request sent');flow(3,'Random User server is responding');
  // Show only the actual live response; never invent a fallback profile.
  const response=await fetch('https://randomuser.me/api/?inc=name,email,location,picture');if(!response.ok)throw Error('The API returned HTTP '+response.status+'.');
  const data=await response.json();latestUser=data.results?.[0];if(!latestUser)throw Error('The API response did not include a user.');
  flow(4,'HTTP '+response.status+' response received');const u=latestUser,n=u.name.first+' '+u.name.last;
  const card=document.querySelector('#profile');card.replaceChildren();const image=document.createElement('img');image.src=u.picture.large;image.alt='Profile photo of '+n;const detail=document.createElement('div');const heading=document.createElement('h3');heading.textContent=n;const email=document.createElement('p');email.textContent=u.email;const country=document.createElement('p');country.textContent=u.location.country;detail.append(heading,email,country);card.append(image,detail);
  document.querySelector('#json-output').textContent=pretty(data);document.querySelector('#copy-json').disabled=false;message('#get-message','Success: profile received with HTTP '+response.status+'.',true);flow(5,'Website displayed the profile');
 }catch(err){latestUser=null;document.querySelector('#profile').textContent='We could not load a profile. Check the message and your internet connection, then retry.';message('#get-message',err.message+' The live request did not succeed.');flow(0,'Request failed')}
 finally{b.disabled=false;b.textContent='Fetch Random User'}
});
document.querySelector('#copy-json').addEventListener('click',async()=>{if(!latestUser)return;try{await navigator.clipboard.writeText(document.querySelector('#json-output').textContent);message('#copy-json','Copied',true)}catch{message('#copy-json','Copy unavailable')}});
document.querySelector('#check-country').addEventListener('click',()=>{const a=document.querySelector('#json-question').value.trim();if(!latestUser)return message('#challenge-feedback','Fetch a live user first, then find location.country.');message('#challenge-feedback',a.toLowerCase()===latestUser.location.country.toLowerCase()?'That matches the country in the live JSON.':'Check location.country in the JSON and try again.',a.toLowerCase()===latestUser.location.country.toLowerCase())});
document.querySelector('#post-form').addEventListener('submit',async e=>{
 e.preventDefault();const f=e.currentTarget,b=f.querySelector('button'),payload={title:document.querySelector('#post-name').value.trim(),body:document.querySelector('#post-body').value.trim(),userId:1};
 document.querySelector('#request-preview').textContent=pretty(payload);b.disabled=true;b.textContent='Sending…';message('#post-message','Sending POST request…');flow(1,'Button clicked');
 try{await new Promise(r=>setTimeout(r,180));flow(2,'POST request sent');flow(3,'JSONPlaceholder is responding');
  // JSONPlaceholder simulates creation and does not persist this post.
  const response=await fetch('https://jsonplaceholder.typicode.com/posts',{method:'POST',headers:{'Content-Type':'application/json; charset=UTF-8'},body:JSON.stringify(payload)});
  const data=await response.json();if(!response.ok)throw Error('The API returned HTTP '+response.status+'.');
  document.querySelector('#post-status').textContent=response.status+' '+response.statusText;document.querySelector('#post-response').textContent=pretty(data);message('#post-message','The API returned a simulated post. It was not permanently saved.',true);flow(5,'Website displayed the response');
 }catch(err){document.querySelector('#post-status').textContent='Request failed';document.querySelector('#post-response').textContent='No successful API response was received.';message('#post-message',err.message+' Check connection and retry.');flow(0,'Request failed')}
 finally{b.disabled=false;b.textContent='Send POST Request'}
});

