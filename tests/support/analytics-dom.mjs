import {parse} from 'parse5';

// A small read-only adapter for the simple class/attribute selectors used by
// analytics. Parse real generated HTML so metadata and escaping are exercised.
export function analyticsDom(html) {
  const root=parse(html), cache=new WeakMap(), elements=[];
  const wrap=node=>{
    if (!node) return null;
    if (cache.has(node)) return cache.get(node);
    const attrs=Object.fromEntries((node.attrs||[]).map(a=>[a.name,a.value]));
    const element={
      nodeType:node.nodeName==='#text'?3:1,
      tagName:node.tagName,
      dataset:Object.fromEntries(Object.entries(attrs).filter(([name])=>name.startsWith('data-')).map(([name,value])=>[name.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),value])),
      getAttribute:name=>attrs[name]??null,
      hasAttribute:name=>name in attrs,
      get parentElement(){return wrap(node.parentNode);},
      closest(selector){
        for(let current=this;current;current=current.parentElement) {
          if(selector.split(',').some(part=>{
            part=part.trim();
            if(part.startsWith('.'))return (current.getAttribute('class')||'').split(/\s+/).includes(part.slice(1));
            const attribute=part.match(/^([a-z]+)?\[([\w-]+)\]$/);
            return attribute?(!attribute[1]||current.tagName===attribute[1])&&current.hasAttribute(attribute[2]):current.tagName===part;
          }))return current;
        }
        return null;
      },
    };
    cache.set(node,element);
    return element;
  };
  const visit=node=>{if(node.tagName)elements.push(wrap(node));for(const child of node.childNodes||[])visit(child);};
  visit(root);
  return elements;
}
export const analyticsAnchor=html=>analyticsDom(html).find(node=>node.tagName==='a');
