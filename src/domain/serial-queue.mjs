// Serialize local commits so concurrent screens and GPS do not start from the same snapshot.
// A failed operation rejects its caller, but must not block subsequent writes.
export function serialQueue(){
 let tail=Promise.resolve();
 return task=>{const result=tail.then(task);tail=result.catch(()=>{});return result};
}
