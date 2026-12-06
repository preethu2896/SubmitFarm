import { describe,it,expect,vi } from 'vitest';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DirectoryWorkflow,validateProfile } from '../../mcp/workflow';
const profile={name:'A sample',url:'https://example.org',email:'owner@example.org',tagline:'A sample product',description:'A description for the test fixture only.',category:'Productivity'};
async function setup(request:typeof fetch){return new DirectoryWorkflow(await mkdtemp(join(tmpdir(),'submitfarm-mcp-test-')),request);}
describe('directory submission boundaries',()=>{
 it('rejects private/local targets and malformed contact data',()=>{for(const url of ['http://example.org','https://127.0.0.1','https://localhost','https://app.local'])expect(()=>validateProfile({...profile,url})).toThrow();});
 it('never sends before approval, and sends only free URL/email once',async()=>{const request=vi.fn().mockResolvedValue(new Response(JSON.stringify({ok:true,listing:{id:123,url:'https://example.org/'}}),{status:201}));const workflow=await setup(request as typeof fetch);const intent=await workflow.prepare('curlship',profile);expect(request).not.toHaveBeenCalled();await expect(workflow.submit(intent.id,intent.digest,false)).rejects.toThrow();expect((await workflow.submit(intent.id,intent.digest,true)).state).toBe('submitted');expect(request).toHaveBeenCalledTimes(1);expect(JSON.parse(request.mock.calls[0][1].body)).toEqual({url:'https://example.org/',email:profile.email});await workflow.submit(intent.id,intent.digest,true);expect(request).toHaveBeenCalledTimes(1);expect((await workflow.prepare('curlship',profile)).id).toBe(intent.id);});
 it('returns browser-required without an external write',async()=>{const request=vi.fn();const workflow=await setup(request as typeof fetch);const intent=await workflow.prepare('product-hunt',profile);expect((await workflow.submit(intent.id,intent.digest,true)).state).toBe('browser-required');expect(request).not.toHaveBeenCalled();});
 it('does not retry an unknown outcome from another process instance',async()=>{const request=vi.fn().mockRejectedValue(Error('timeout'));const root=await mkdtemp(join(tmpdir(),'submitfarm-mcp-test-'));const workflow=new DirectoryWorkflow(root,request as typeof fetch);const intent=await workflow.prepare('curlship',profile);expect((await workflow.submit(intent.id,intent.digest,true)).state).toBe('unknown');const second=new DirectoryWorkflow(root,request as typeof fetch);await second.submit(intent.id,intent.digest,true);expect(request).toHaveBeenCalledTimes(1);});
});
