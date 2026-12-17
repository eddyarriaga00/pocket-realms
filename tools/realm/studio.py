"""uv run --with 'mcp>=1,<2' tools/realm/studio.py build [asset]"""
import asyncio, sys, subprocess
from pathlib import Path
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
from mcp.server.fastmcp import FastMCP

root=Path(__file__).resolve().parents[2]
assets=('cottage','beacon','oath','post','arlen','infirmary','font','college','iven','quill','cast','still','spring','chimes','resin','loom')
server=FastMCP('Eclipse Atelier')

@server.tool()
def render_realm(asset:str)->str:
    """Build one editable Blender scene and its GLB mesh using the project recipe."""
    if asset not in assets:
        raise ValueError('Expected '+', '.join(assets))
    result=subprocess.run(['blender','-b','--factory-startup','--python-exit-code','1','-P',
         'tools/realm/cast.py' if asset=='cast' else 'tools/realm/keepers.py' if asset in ('iven','quill') else 'tools/realm/model.py','--',asset],cwd=root,capture_output=True,text=True,timeout=480)
    if result.returncode:
        raise RuntimeError((result.stdout+result.stderr)[-1200:])
    target=root/'models/eclipse'/(('orders' if asset=='cast' else asset)+'.glb')
    return f'{asset}: {target.stat().st_size} bytes'

async def build():
    params=StdioServerParameters(command=sys.executable,args=[str(Path(__file__).resolve())])
    async with stdio_client(params) as pipes, ClientSession(*pipes) as session:
        await session.initialize()
        for asset in sys.argv[2:] or assets:
            result=await session.call_tool('render_realm',{'asset':asset})
            if result.isError: raise RuntimeError(result.content[0].text)
            print(result.content[0].text,flush=True)

if __name__=='__main__':
    if 'build' in sys.argv: asyncio.run(build())
    else: server.run()
