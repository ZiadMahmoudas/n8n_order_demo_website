const input = $input.first().json;
let body = input.body ?? input;

// نسخة الموقع ترسل البيانات داخل حقل payload بصيغة form-urlencoded
// لتجنب CORS preflight عند الاتصال المباشر من المتصفح.
if (body && typeof body === "object" && typeof body.payload === "string") {
  body = JSON.parse(body.payload);
} else if (typeof body === "string") {
  body = JSON.parse(body);
}
const digits = value => String(value ?? "").replace(/\D/g, "");
function normalizeEgyptianPhone(value) {
  let phone = digits(value);
  if (!phone) return null;
  if (phone.startsWith("00")) phone = phone.slice(2);
  if (phone.startsWith("20")) return phone;
  if (phone.startsWith("0")) return `20${phone.slice(1)}`;
  return `20${phone}`;
}
const rawItems = Array.isArray(body.items) ? body.items : [];
const items = rawItems.map((item, index) => {
  const quantity = Math.max(1, Number(item.qty ?? 1));
  const unitPrice = Math.max(0, Number(item.unit_price ?? 0));
  return {line_number:index+1,sku:String(item.sku??"").trim(),name:String(item.name??"").trim(),quantity,unit_price:unitPrice,line_total:Number((quantity*unitPrice).toFixed(2))};
});
const subtotal=Number(items.reduce((s,x)=>s+x.line_total,0).toFixed(2));
const shipping=subtotal===0||subtotal>=1000?0:60;
const total=Number((subtotal+shipping).toFixed(2));
const orderId=String(body.order_id??"").trim();
const customerName=String(body.customer?.name??"").trim();
const phone=normalizeEgyptianPhone(body.customer?.phone);
const email=String(body.customer?.email??"").trim().toLowerCase();
const address=String(body.customer?.address??"").trim();
const paymentMethod=String(body.payment_method??"").trim();
const errors=[];
if(!orderId) errors.push("order_id is required");
if(customerName.length<3) errors.push("valid customer name is required");
if(!phone||phone.length<11) errors.push("valid phone number is required");
if(address.length<5) errors.push("valid address is required");
if(items.length===0) errors.push("at least one item is required");
if(!["cash_on_delivery","bank_transfer","online"].includes(paymentMethod)) errors.push("unsupported payment method");
let priority=total>=3000?"high":"normal";
if(String(body.notes??"").toLowerCase().includes("urgent")) priority="urgent";
const now=new Date().toISOString();
return [{json:{valid:errors.length===0,errors,event:String(body.event??"order.created"),order_id:orderId,customer:{name:customerName,phone,email,address,whatsapp_opt_in:Boolean(body.whatsapp_opt_in)},items,totals:{subtotal,shipping,total},payment:{method:paymentMethod,status:String(body.payment_status??"pending")},source:String(body.source??"unknown"),notes:String(body.notes??"").trim(),priority,status:"received",conversation_state:"awaiting_confirmation",created_at:now,updated_at:now}}];