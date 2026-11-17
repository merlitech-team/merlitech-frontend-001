const api_url="http://localhost:3000";

export async function apiReq(path,options={}) {
    try{
        const res= await fetch(`${api_url}${path}`,options);
        const data=await res.json();
        if(!res.ok){
            return {  success: false, status: res.status, data: data  };
        }
        return { 
            success: true, 
            status: res.status, 
            data: data 
        };

    }catch(e){
       
        return { 
            success: false, 
            status: 0, 
            err: "Could not connect to the server"
        
        }
    }
    
}


