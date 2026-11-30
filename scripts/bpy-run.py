# Run a Blender script with the pip "bpy" module: python runblend.py <script> -- <args>
import sys, runpy
import bpy  # noqa: F401  (must be imported first so bmesh/mathutils become available)
script = sys.argv[1]
sys.argv = [script] + sys.argv[2:]
runpy.run_path(script, run_name="__main__")
