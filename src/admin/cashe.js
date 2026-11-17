export function setCash(key,data){
    localStorage.setItem(key, JSON.stringify(data));
}

export function getCash(key, backup=null){
    try{
        const savedeteloz=localStorage.getItem(key);
        return savedeteloz? JSON.parse(savedeteloz):backup;

    }catch{
        return backup;
    }
}

export function clCash(){
    ['user','tasks', 'lessons','courses'].forEach((k)=>{localStorage.removeItem(k)})
}