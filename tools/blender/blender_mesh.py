"""Conversão de malhas do kit (Y para cima) para objetos do Blender."""
import bpy
import numpy as np


def to_blender(v):
    v = np.asarray(v, float)
    return np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)


def make(name, verts, faces, smooth, material, uv, color=None):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(to_blender(verts).tolist(), [], faces)
    mesh.polygons.foreach_set("use_smooth", smooth)
    loops = np.empty(len(mesh.loops), int)
    mesh.loops.foreach_get("vertex_index", loops)
    layer = mesh.uv_layers.new(name="UVMap")
    layer.data.foreach_set("uv", np.asarray(uv, np.float32)[loops].ravel())
    if color is not None:
        rgba = np.concatenate([color, np.ones((len(color), 1))], 1).astype(np.float32)
        attr = mesh.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
        attr.data.foreach_set("color", rgba.ravel())
        mesh.color_attributes.active_color = attr
    mesh.materials.append(material)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def material(name, image=None, color=(.5, .5, .5)):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = 1
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    if image:
        node = m.node_tree.nodes.new("ShaderNodeTexImage")
        node.image = image
        m.node_tree.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
    return m
